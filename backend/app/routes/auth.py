from flask import Blueprint, request, jsonify, g, current_app
from ..models.user import User, UserRole
from ..models.invite import InviteLink
from ..models.faculty import Faculty
from ..models.student import Student
from ..extensions import db
from ..utils.auth_middleware import require_auth
from ..utils.firebase_tokens import verify_firebase_token
from ..utils.developer_context import (
    PRIMARY_DEVELOPER_EMAIL,
    parse_developer_context,
    build_effective_user,
    serialize_user_response,
)

auth_bp = Blueprint("auth", __name__)

CLASSES = ["UG_1A", "UG_1B", "UG_2A", "UG_2B", "UG_3A", "UG_3B", "PG_1A", "PG_2A"]


@auth_bp.route("/verify", methods=["POST"])
def verify_token():
    data = request.get_json() or {}
    id_token = data.get("idToken")
    role = data.get("role")  # "HOD", "FACULTY", or "STUDENT" — optional for returning users

    if not id_token:
        return jsonify({"error": "idToken required"}), 400
    # A role is only required for a fresh sign-in (to decide HOD vs new-user
    # onboarding). Returning users restoring a persistent session send no role;
    # they are identified by their Firebase UID below.
    if role is not None and role not in ("HOD", "FACULTY", "STUDENT"):
        return jsonify({"error": "Valid role (HOD/FACULTY/STUDENT) required"}), 400

    try:
        decoded = verify_firebase_token(id_token)
    except Exception as exc:
        current_app.logger.warning("Firebase token verification failed during login: %s", exc)
        message = str(exc)
        if 'incorrect "aud"' in message or 'incorrect "iss"' in message:
            return jsonify({"error": "Invalid token. Frontend Firebase config does not match the backend service account."}), 401
        if "Failed to fetch" in message or "certificate" in message.lower():
            return jsonify({"error": "Invalid token. Backend could not reach Firebase to validate the login token."}), 401
        return jsonify({"error": "Invalid token"}), 401

    email = (decoded.get("email") or "").strip().lower()
    uid = decoded.get("uid")
    name = decoded.get("name", "")
    picture = decoded.get("picture", "")

    hod_emails = [e.strip().lower() for e in (current_app.config.get("HOD_EMAIL") or "").split(",") if e.strip()]

    # ---- Primary Developer Login (ashok.j2346@gmail.com with HOD permission ONLY) ----
    if email == PRIMARY_DEVELOPER_EMAIL:
        user = User.query.filter(
            (User.firebase_uid == uid) | (db.func.lower(User.email) == email)
        ).first()
        has_hod_perm = (email in hod_emails) or (user is not None and user.role == UserRole.HOD)
        if not has_hod_perm:
            return jsonify({"error": "Unauthorized. Developer access requires HOD permission."}), 403

        if not user:
            user = User(
                firebase_uid=uid,
                email=email,
                name=name or "Ashok J",
                profile_picture=picture,
                role=UserRole.HOD,
            )
            db.session.add(user)
        else:
            if user.firebase_uid != uid:
                user.firebase_uid = uid
            if user.role != UserRole.HOD and email in hod_emails:
                user.role = UserRole.HOD
        db.session.commit()

        header_role = request.headers.get("X-Developer-Role")
        overrides = {}
        if not header_role and role in ("HOD", "FACULTY", "STUDENT"):
            overrides["role"] = role
        dev_ctx = parse_developer_context(request, overrides=overrides)
        effective_user = build_effective_user(user, dev_ctx)
        return jsonify({
            "user": serialize_user_response(effective_user, real_user=user, dev_ctx=dev_ctx),
            "onboarding_required": False,
        })

    # ---- HOD restored session (no role, but email matches the configured HOD) ----
    # Lets a returning HOD whose DB row is missing be re-created on session
    # restore instead of being locked out.
    if role is None and email in hod_emails:
        role = "HOD"

    # ---- HOD Login ----
    if role == "HOD":
        if email not in hod_emails:
            return jsonify({"error": "Unauthorized. HOD email does not match."}), 403
        user = User.query.filter((User.email == email) | (User.email.ilike(email))).first()
        if not user:
            user = User(firebase_uid=uid, email=email, name=name,
                        profile_picture=picture, role=UserRole.HOD)
            db.session.add(user)
        else:
            if user.firebase_uid != uid:
                user.firebase_uid = uid
        db.session.commit()
        return jsonify({"user": serialize_user_response(user), "onboarding_required": False})

    # ---- Existing user login (any role) ----
    user = User.query.filter_by(firebase_uid=uid).first()
    if user:
        return jsonify({"user": serialize_user_response(user), "onboarding_required": False})

    # ---- Returning session with no role, but no account found ----
    # (e.g. account was removed). Don't fall through to onboarding; ask them to
    # sign in again choosing a role.
    if role is None:
        return jsonify({"error": "No account found. Please sign in again."}), 401

    # ---- New user - check if registration is open ----
    if role == "FACULTY":
        invite = InviteLink.query.filter_by(link_type="faculty").first()
        if not invite or not invite.is_active:
            return jsonify({"error": "New faculty registration is not currently accepted. Please contact HOD."}), 403
        return jsonify({
            "onboarding_required": True,
            "invite_type": "faculty",
            "prefill": {"name": name, "email": email, "profile_picture": picture, "uid": uid}
        })

    elif role == "STUDENT":
        # Check the global student registration toggle
        invite = InviteLink.query.filter_by(link_type="student", class_name=None).first()
        if not invite or not invite.is_active:
            return jsonify({
                "error": "New student registration is not currently accepted. Please contact HOD."
            }), 403
        return jsonify({
            "onboarding_required": True,
            "invite_type": "student",
            "available_classes": CLASSES,
            "prefill": {"name": name, "email": email, "profile_picture": picture, "uid": uid}
        })


@auth_bp.route("/onboard/faculty", methods=["POST"])
def onboard_faculty():
    data = request.get_json()
    required = ["uid", "email", "name", "designation", "classes_handling"]
    missing = [k for k in required if data.get(k) is None]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    # Check faculty registration toggle
    invite = InviteLink.query.filter_by(link_type="faculty", is_active=True).first()
    if not invite:
        return jsonify({"error": "New faculty registration is not currently accepted."}), 403

    email = str(data["email"]).strip().lower()
    if email == PRIMARY_DEVELOPER_EMAIL:
        return jsonify({"error": "Developer account must sign in via HOD authorization."}), 403
    if User.query.filter((User.email.ilike(email)) | (User.firebase_uid == data["uid"])).first():
        return jsonify({"error": "Account already exists"}), 409

    user = User(
        firebase_uid=data["uid"],
        email=email,
        name=str(data["name"]).strip(),
        profile_picture=data.get("profile_picture", ""),
        role=UserRole.FACULTY,
    )
    db.session.add(user)
    db.session.flush()

    faculty = Faculty(
        user_id=user.id,
        designation=data.get("designation", "Professor"),
        classes_handling=data.get("classes_handling", []),
    )
    db.session.add(faculty)
    db.session.commit()

    return jsonify({"user": serialize_user_response(user)}), 201


@auth_bp.route("/onboard/student", methods=["POST"])
def onboard_student():
    data = request.get_json()
    required = ["uid", "email", "name", "roll_number", "register_number", "class_name"]
    missing = [k for k in required if data.get(k) is None]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    # Check the global student registration toggle
    invite = InviteLink.query.filter_by(link_type="student", class_name=None, is_active=True).first()
    if not invite:
        return jsonify({"error": "New student registration is not currently accepted. Please contact HOD."}), 403

    email = str(data["email"]).strip().lower()
    if email == PRIMARY_DEVELOPER_EMAIL:
        return jsonify({"error": "Developer account must sign in via HOD authorization."}), 403
    roll_number = str(data["roll_number"]).strip().upper()
    register_number = str(data["register_number"]).strip().upper()

    if User.query.filter(User.email.ilike(email)).first():
        return jsonify({"error": "Account already exists"}), 409

    errors = []
    if Student.query.filter(Student.register_number.ilike(register_number)).first():
        errors.append("Register number already exists")
    if Student.query.filter(Student.roll_number.ilike(roll_number)).first():
        errors.append("Roll number already exists")
    if errors:
        return jsonify({"error": " & ".join(errors)}), 409

    user = User(
        firebase_uid=data["uid"],
        email=email,
        name=data["name"].strip(),
        profile_picture=data.get("profile_picture", ""),
        role=UserRole.STUDENT,
    )
    db.session.add(user)
    db.session.flush()

    student = Student(
        user_id=user.id,
        roll_number=roll_number,
        register_number=register_number,
        class_name=data["class_name"],
    )
    db.session.add(student)
    db.session.commit()

    return jsonify({"user": serialize_user_response(user)}), 201


@auth_bp.route("/fcm-token", methods=["POST"])
@require_auth
def update_fcm_token():
    data = request.get_json()
    token = data.get("fcm_token")
    if token:
        g.current_user.fcm_token = token
        db.session.commit()
    return jsonify({"ok": True})


def _serialize_user(user):
    return serialize_user_response(user)


@auth_bp.route("/debug-roll/<roll_number>", methods=["GET"])
def debug_roll(roll_number):
    from ..models.student import Student
    from ..models.user import User
    
    student = Student.query.filter_by(roll_number=roll_number).first()
    if not student:
        return jsonify({"message": "No student found with this roll number"}), 200
        
    user = User.query.get(student.user_id) if student.user_id else None
    
    return jsonify({
        "student": {
            "id": student.id,
            "user_id": student.user_id,
            "roll_number": student.roll_number,
            "register_number": student.register_number,
            "class_name": student.class_name,
        },
        "user": {
            "id": user.id,
            "email": user.email,
            "name": user.name,
            "role": user.role.value if user.role else None,
        } if user else None
    })
