from flask import Blueprint, request, jsonify, g
from ..extensions import db
from ..models.user import User, UserRole
from ..models.student import Student
from ..models.forum_member import ForumMember
from ..models import FORUM_ELIGIBLE_CLASSES
from ..utils.auth_middleware import require_auth, require_hod
from ..utils.cloudinary_helper import upload_file
from datetime import datetime, timedelta

forum_bp = Blueprint("forum", __name__)


@forum_bp.route("/members", methods=["GET"])
def list_members():
    try:
        members = ForumMember.query.filter_by(is_visible=True).join(Student).join(User).filter(User.role == UserRole.STUDENT).all()
    except Exception:
        # is_visible column might not exist in the live DB yet (pending migration)
        # Fall back to fetching all members without that filter
        members = ForumMember.query.join(Student).join(User).filter(User.role == UserRole.STUDENT).all()

    result = []
    for m in members:
        try:
            student = m.student
            if not student:
                continue
            user = student.user
            if not user:
                continue
            result.append({
                "id": m.id,
                "user_id": user.id,
                "name": user.name,
                "profile_picture": user.profile_picture,
                "role": m.role,
                "class_name": student.class_name,
                "is_update_coordinator": m.is_update_coordinator,
            })
        except Exception as e:
            import traceback
            print(f"[ERROR] list_members: failed to serialize member id={m.id}: {e}\n{traceback.format_exc()}", flush=True)
            continue

    return jsonify({"members": result})



@forum_bp.route("/eligible-students", methods=["GET"])
@require_hod
def eligible_students():
    """Students from forum-eligible classes (3A/3B) who are not yet forum
    members, optionally filtered by a search term. For the assign-member picker.
    """
    search = request.args.get("search", "").strip()
    query = (
        Student.query
        .join(User)
        .filter(User.role == UserRole.STUDENT)
        .filter(Student.class_name.in_(FORUM_ELIGIBLE_CLASSES))
        .filter(Student.is_forum_member.is_(False))
    )
    if search:
        like = f"%{search}%"
        query = query.filter(db.or_(
            User.name.ilike(like),
            User.email.ilike(like),
            Student.roll_number.ilike(like),
            Student.register_number.ilike(like),
        ))
    students = query.order_by(User.name.asc()).limit(20).all()
    return jsonify({
        "students": [
            {
                "id": s.id,
                "name": s.user.name,
                "email": s.user.email,
                "profile_picture": s.user.profile_picture,
                "class_name": s.class_name,
                "roll_number": s.roll_number,
            }
            for s in students
        ]
    })


@forum_bp.route("/members", methods=["POST"])
@require_hod
def assign_member():
    data = request.get_json()
    student_id = data.get("student_id")
    role = data.get("role")

    if not student_id or not role:
        return jsonify({"error": "student_id and role required"}), 400

    student = Student.query.get_or_404(student_id)
    if student.class_name not in FORUM_ELIGIBLE_CLASSES:
        return jsonify({"error": "Forum members can only be from 3A or 3B"}), 400

    if ForumMember.query.filter_by(student_id=student_id).first():
        return jsonify({"error": "Already a forum member"}), 409

    # Enforce President and Vice President uniqueness check
    if role.lower() in ["president", "vice president"]:
        existing = ForumMember.query.filter(db.func.lower(ForumMember.role) == role.lower()).first()
        if existing:
            return jsonify({"error": f"A student is already assigned as {role}."}), 400

    member = ForumMember(student_id=student_id, role=role)
    student.is_forum_member = True
    db.session.add(member)
    db.session.commit()

    from ..utils.fcm_helper import send_notification
    send_notification(
        recipient_id=student.user_id,
        title="Added to the Forum",
        body=f"You have been assigned as a forum member ({role}).",
        notif_type="forum_assigned",
        reference_id=member.id,
    )

    return jsonify({"member": {"id": member.id, "role": member.role}}), 201


@forum_bp.route("/members/<int:member_id>", methods=["DELETE"])
@require_hod
def remove_member(member_id):
    member = ForumMember.query.get_or_404(member_id)
    student = member.student
    student.is_forum_member = False
    db.session.delete(member)
    db.session.commit()
    return jsonify({"ok": True})


@forum_bp.route("/members/<int:member_id>/coordinator", methods=["POST"])
@require_hod
def toggle_coordinator(member_id):
    member = ForumMember.query.get_or_404(member_id)
    member.is_update_coordinator = not member.is_update_coordinator
    db.session.commit()
    return jsonify({"is_update_coordinator": member.is_update_coordinator})


# Forum Posts

@forum_bp.route("/posts", methods=["GET"])
@require_auth
def list_posts():
    from ..models.forum_post import ForumPost
    import traceback
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 10, type=int)

    try:
        query = ForumPost.query.filter_by(is_deleted=False)
        paginated = query.order_by(ForumPost.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        posts = [_serialize_post(p, g.current_user) for p in paginated.items]
        total = paginated.total
        pages = paginated.pages
    except Exception as e:
        print(f"[ERROR] list_posts query failed: {e}\n{traceback.format_exc()}", flush=True)
        # Return empty list so the UI shows 'No posts' instead of crashing
        # This usually means the DB schema is missing columns — run init_db.py on the server
        posts = []
        total = 0
        pages = 0

    return jsonify({
        "posts": posts,
        "total": total,
        "pages": pages,
    })



@forum_bp.route("/posts", methods=["POST"])
@require_auth
def create_post():
    if request.is_json:
        data = request.get_json()
    else:
        data = request.form
    user = g.current_user

    # Check if forum member (students must be forum members, HOD and Faculty are allowed by default)
    is_forum_member = False
    if user.role == UserRole.STUDENT:
        student = user.student_profile
        if student and student.is_forum_member:
            is_forum_member = True
    elif user.role in [UserRole.HOD, UserRole.FACULTY]:
        is_forum_member = True

    if not is_forum_member:
        return jsonify({"error": "Only forum members can post"}), 403

    content = data.get("content", "").strip() or None
    files = request.files.getlist("attachment")
    attachments = []

    if files:
        for file in files:
            if not file or not file.filename:
                continue
            try:
                res = upload_file(file, folder="dpms/forum_posts")
                attachments.append(res)
            except ValueError as e:
                return jsonify({"error": str(e)}), 400

    attachment_urls = ",".join([a["url"] for a in attachments]) if attachments else None
    attachment_types = ",".join([a["type"] for a in attachments]) if attachments else None

    title = data.get("title", "").strip() or None
    tags = data.get("tags", "").strip() or None

    if not content and not attachment_urls:
        return jsonify({"error": "Content cannot be empty"}), 400

    from ..models.forum_post import ForumPost
    post = ForumPost(
        title=title,
        content=content,
        tags=tags,
        posted_by=user.id,
        attachment_url=attachment_urls,
        attachment_type=attachment_types,
    )
    db.session.add(post)
    db.session.commit()

    return jsonify({"post": _serialize_post(post, user)}), 201


@forum_bp.route("/posts/<int:post_id>", methods=["PATCH"])
@require_auth
def edit_post(post_id):
    from ..models.forum_post import ForumPost
    post = ForumPost.query.get_or_404(post_id)

    if post.posted_by != g.current_user.id:
        return jsonify({"error": "Cannot edit others' posts"}), 403

    if post.is_deleted:
        return jsonify({"error": "Cannot edit a deleted post"}), 400

    edit_window = timedelta(minutes=30)
    if datetime.utcnow() - post.created_at > edit_window:
        return jsonify({"error": "Edit window expired (30 minutes)"}), 400

    data = request.get_json()
    new_title = data.get("title", "").strip()
    new_content = data.get("content", "").strip()
    new_tags = data.get("tags", "").strip()
    if not new_content:
        return jsonify({"error": "Content cannot be empty"}), 400

    post.title = new_title or None
    post.content = new_content
    post.tags = new_tags or None
    post.is_edited = True
    post.updated_at = datetime.utcnow()
    db.session.commit()

    return jsonify({"post": _serialize_post(post, g.current_user)})


@forum_bp.route("/posts/<int:post_id>", methods=["GET"])
@require_auth
def get_post(post_id):
    from ..models.forum_post import ForumPost
    post = ForumPost.query.get_or_404(post_id)
    if post.is_deleted:
        return jsonify({"error": "Post has been deleted"}), 404
    return jsonify({"post": _serialize_post(post, g.current_user)})


@forum_bp.route("/posts/<int:post_id>", methods=["DELETE"])
@require_auth
def delete_post(post_id):
    from ..models.forum_post import ForumPost
    post = ForumPost.query.get_or_404(post_id)
    if post.posted_by != g.current_user.id and g.current_user.role != UserRole.HOD:
        return jsonify({"error": "Cannot delete others' posts"}), 403
    if post.is_deleted:
        return jsonify({"error": "Already deleted"}), 400
    post.is_deleted = True
    post.content = None
    post.attachment_url = None
    db.session.commit()
    return jsonify({"ok": True})


@forum_bp.route("/posts/<int:post_id>/like", methods=["POST"])
@require_auth
def toggle_like(post_id):
    from ..models.forum_post import ForumPost, forum_post_likes
    ForumPost.query.get_or_404(post_id)

    existing = db.session.execute(
        forum_post_likes.select().where(
            forum_post_likes.c.post_id == post_id,
            forum_post_likes.c.user_id == g.current_user.id
        )
    ).first()

    if existing:
        db.session.execute(
            forum_post_likes.delete().where(
                forum_post_likes.c.post_id == post_id,
                forum_post_likes.c.user_id == g.current_user.id
            )
        )
        liked = False
    else:
        db.session.execute(
            forum_post_likes.insert().values(post_id=post_id, user_id=g.current_user.id)
        )
        liked = True

    db.session.commit()
    count = db.session.execute(
        db.text("SELECT COUNT(*) FROM forum_post_likes WHERE post_id = :pid"),
        {"pid": post_id}
    ).scalar()

    return jsonify({"liked": liked, "count": count})


def _serialize_post(p, current_user=None):
    from ..models.user import User
    from ..models.forum_post import forum_post_likes
    from ..models.forum_member import ForumMember
    try:
        poster = User.query.get(p.posted_by) if p.posted_by else None
        liked = False
        if current_user is not None:
            liked = db.session.execute(
                forum_post_likes.select().where(
                    forum_post_likes.c.post_id == p.id,
                    forum_post_likes.c.user_id == current_user.id,
                )
            ).first() is not None

        forum_role = None
        if poster:
            if poster.role.value == "STUDENT" and poster.student_profile:
                fm = ForumMember.query.filter_by(student_id=poster.student_profile.id).first()
                if fm:
                    forum_role = fm.role
            elif poster.role.value in ["HOD", "FACULTY"]:
                forum_role = poster.role.value

        # Direct SQL COUNT — avoids ORM relationship loading issues entirely
        like_count = db.session.execute(
            db.text("SELECT COUNT(*) FROM forum_post_likes WHERE post_id = :pid"),
            {"pid": p.id}
        ).scalar() or 0

        # Null-safe datetime helpers
        created_iso = p.created_at.isoformat() if p.created_at else None
        updated_iso = (p.updated_at or p.created_at).isoformat() if (p.updated_at or p.created_at) else None

        return {
            "id": p.id,
            "title": p.title,
            "content": p.content,
            "tags": p.tags,
            "posted_by": {
                "id": p.posted_by,
                "name": poster.name if poster else "Unknown",
                "profile_picture": poster.profile_picture if poster else None,
                "role": poster.role.value if poster else "Unknown",
                "forum_role": forum_role,
            } if poster else {"id": p.posted_by, "name": "Unknown", "profile_picture": None, "role": "Unknown", "forum_role": None},
            "is_deleted": p.is_deleted,
            "is_edited": p.is_edited,
            "attachment_url": p.attachment_url,
            "attachment_type": p.attachment_type,
            "created_at": created_iso,
            "updated_at": updated_iso,
            "like_count": like_count,
            "liked": liked,
        }
    except Exception as e:
        import traceback
        print(f"[ERROR] _serialize_post failed for post id={p.id}: {e}\n{traceback.format_exc()}", flush=True)
        # Return a safe fallback so one bad post never kills the whole list
        return {
            "id": p.id,
            "title": None,
            "content": "[Error loading post]",
            "tags": None,
            "posted_by": {"id": None, "name": "Unknown", "profile_picture": None, "role": "Unknown", "forum_role": None},
            "is_deleted": True,
            "is_edited": False,
            "attachment_url": None,
            "attachment_type": None,
            "created_at": None,
            "updated_at": None,
            "like_count": 0,
            "liked": False,
        }


@forum_bp.route("/invite", methods=["GET"])
@require_hod
def get_forum_invite():
    from ..models.invite import InviteLink
    invite = InviteLink.query.filter_by(link_type="forum").first()
    if not invite:
        invite = InviteLink(link_type="forum")
        db.session.add(invite)
        db.session.commit()
    return jsonify({"token": invite.token, "is_active": invite.is_active})


@forum_bp.route("/invite/toggle", methods=["POST"])
@require_hod
def toggle_forum_invite():
    from ..models.invite import InviteLink
    invite = InviteLink.query.filter_by(link_type="forum").first()
    if not invite:
        invite = InviteLink(link_type="forum")
        db.session.add(invite)
    invite.is_active = not invite.is_active
    db.session.commit()
    return jsonify({"is_active": invite.is_active})
