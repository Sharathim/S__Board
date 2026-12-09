from flask import current_app
from ..extensions import db
from ..models.user import User, UserRole
from ..models.faculty import Faculty
from ..models.student import Student

PRIMARY_DEVELOPER_EMAIL = "ashok.j2346@gmail.com"
DEVELOPER_EMAILS = frozenset({
    "ashok.j2346@gmail.com",
    "rathisha273@gmail.com",
})
ALL_CLASSES = ["UG_1A", "UG_1B", "UG_2A", "UG_2B", "UG_3A", "UG_3B", "PG_1A", "PG_2A"]
VALID_ROLES = {"HOD", "FACULTY", "STUDENT"}
DEFAULT_DEV_CLASS = "UG_3A"
DEFAULT_FORUM_ROLE = "Placement Coordinator"


def is_developer_email(email: str) -> bool:
    return (email or "").strip().lower() in DEVELOPER_EMAILS


def get_hod_emails():
    raw = current_app.config.get("HOD_EMAIL") or ""
    return [e.strip().lower() for e in raw.split(",") if e.strip()]


def is_developer_account(user, hod_emails=None) -> bool:
    """Strictly check that only authorized developer accounts with HOD permission can enter Developer Mode."""
    if not user:
        return False
    email = (user.email or "").strip().lower()
    if not is_developer_email(email):
        return False
    if user.role == UserRole.HOD:
        return True
    emails = hod_emails if hod_emails is not None else get_hod_emails()
    return email in emails


def _parse_bool_header(val, default=True):
    if val is None or val == "":
        return default
    return str(val).strip().lower() not in ("0", "false", "no", "off")


def parse_developer_context(req=None, overrides=None) -> dict:
    """Parse active developer simulation context from headers or explicit payload overrides."""
    overrides = overrides or {}
    headers = req.headers if req is not None else {}

    raw_role = overrides.get("role") or headers.get("X-Developer-Role") or "HOD"
    active_role = str(raw_role).strip().upper()
    if active_role not in VALID_ROLES:
        active_role = "HOD"

    raw_class = overrides.get("dev_class") or headers.get("X-Developer-Class") or DEFAULT_DEV_CLASS
    dev_class = str(raw_class).strip().upper()
    if dev_class not in ALL_CLASSES:
        dev_class = DEFAULT_DEV_CLASS

    if "is_incharge" in overrides and overrides["is_incharge"] is not None:
        is_incharge = bool(overrides["is_incharge"])
    else:
        is_incharge = _parse_bool_header(headers.get("X-Developer-Incharge"), default=True)

    if "is_coordinator" in overrides and overrides["is_coordinator"] is not None:
        is_coordinator = bool(overrides["is_coordinator"])
    else:
        is_coordinator = _parse_bool_header(headers.get("X-Developer-Coordinator"), default=True)

    if "forum_role" in overrides:
        raw_forum_role = overrides.get("forum_role")
    else:
        raw_forum_role = headers.get("X-Developer-Forum-Role", DEFAULT_FORUM_ROLE)

    forum_role_str = (str(raw_forum_role).strip() if raw_forum_role is not None else "")
    forum_role = None if forum_role_str.lower() in ("", "none", "null") else forum_role_str

    return {
        "active_role": active_role,
        "dev_class": dev_class,
        "is_incharge": is_incharge,
        "is_coordinator": is_coordinator,
        "forum_role": forum_role,
    }


def ensure_developer_sandbox_profiles(real_user, dev_class=DEFAULT_DEV_CLASS, commit=True):
    """
    Lazily ensure the developer account has sandbox Faculty and Student rows
    for FK-backed actions (Accomplishments, Forms, ResumeScans, Faculty self-edit)
    without ever altering real_user.role (which remains UserRole.HOD).
    """
    changed = False

    fp = real_user.faculty_profile
    if not fp:
        fp = Faculty(
            user_id=real_user.id,
            designation="Professor",
            classes_handling=list(ALL_CLASSES),
            is_update_coordinator=True,
            class_incharge_of=None,  # Kept None in DB so real class incharges are untouched
        )
        db.session.add(fp)
        changed = True

    sp = real_user.student_profile
    if not sp:
        base_reg = "DEV2026001"
        if Student.query.filter_by(register_number=base_reg).first():
            base_reg = f"DEV{str(real_user.id).zfill(6)}"
        base_roll = "DEV001"
        if Student.query.filter_by(roll_number=base_roll).first():
            base_roll = f"DEV{str(real_user.id).zfill(3)}"
        sp = Student(
            user_id=real_user.id,
            roll_number=base_roll,
            register_number=base_reg,
            class_name=dev_class if dev_class in ALL_CLASSES else DEFAULT_DEV_CLASS,
            is_forum_member=False,
        )
        db.session.add(sp)
        changed = True
    elif dev_class in ALL_CLASSES and sp.class_name != dev_class:
        sp.class_name = dev_class
        changed = True

    if changed and commit:
        db.session.commit()
    elif changed:
        db.session.flush()

    return fp, sp


class DevFacultyProfileProxy:
    """In-memory overlay over the developer's Faculty profile for virtual role simulation."""

    _WRITABLE_ATTRS = {"designation", "classes_handling", "extra_class_access"}

    def __init__(self, real_fp, dev_ctx):
        object.__setattr__(self, "_fp", real_fp)
        object.__setattr__(self, "_ctx", dev_ctx)

    @property
    def class_incharge_of(self):
        return self._ctx["dev_class"] if self._ctx.get("is_incharge", True) else None

    @property
    def is_update_coordinator(self):
        return bool(self._ctx.get("is_coordinator", True))

    @property
    def classes_handling(self):
        existing = self._fp.classes_handling
        return list(existing) if existing else list(ALL_CLASSES)

    def __getattr__(self, name):
        return getattr(self._fp, name)

    def __setattr__(self, name, value):
        if name in self._WRITABLE_ATTRS:
            setattr(self._fp, name, value)
        else:
            object.__setattr__(self, name, value)


class DevStudentProfileProxy:
    """In-memory overlay over the developer's Student profile for virtual role simulation."""

    def __init__(self, real_sp, dev_ctx):
        object.__setattr__(self, "_sp", real_sp)
        object.__setattr__(self, "_ctx", dev_ctx)

    @property
    def class_name(self):
        return self._ctx["dev_class"]

    @property
    def is_forum_member(self):
        return bool(self._ctx.get("forum_role"))

    @property
    def forum_role(self):
        return self._ctx.get("forum_role")

    @property
    def is_update_coordinator(self):
        fr = self._ctx.get("forum_role") or ""
        return bool(self._ctx.get("is_coordinator", False)) or fr.lower() == "media secretary"

    def __getattr__(self, name):
        return getattr(self._sp, name)

    def __setattr__(self, name, value):
        setattr(self._sp, name, value)


class DevUserProxy:
    """
    Request-scoped user proxy when ashok.j2346@gmail.com switches active role
    to FACULTY or STUDENT. Leaves the underlying PostgreSQL User row as HOD.
    """

    _WRITABLE_ATTRS = {"name", "profile_picture", "fcm_token", "push_enabled"}

    def __init__(self, real_user, dev_ctx, real_fp=None, real_sp=None):
        object.__setattr__(self, "_real_user", real_user)
        object.__setattr__(self, "_ctx", dev_ctx)
        object.__setattr__(
            self,
            "_fp_proxy",
            DevFacultyProfileProxy(real_fp, dev_ctx) if real_fp is not None else None,
        )
        object.__setattr__(
            self,
            "_sp_proxy",
            DevStudentProfileProxy(real_sp, dev_ctx) if real_sp is not None else None,
        )

    @property
    def role(self):
        return UserRole[self._ctx["active_role"]]

    @property
    def faculty_profile(self):
        return self._fp_proxy

    @property
    def student_profile(self):
        return self._sp_proxy

    @property
    def is_developer(self):
        return True

    @property
    def base_role(self):
        return self._real_user.role

    def __getattr__(self, name):
        return getattr(self._real_user, name)

    def __setattr__(self, name, value):
        if name in self._WRITABLE_ATTRS:
            setattr(self._real_user, name, value)
        else:
            object.__setattr__(self, name, value)


def build_effective_user(real_user, dev_ctx):
    """Return either real_user (HOD mode) or DevUserProxy (FACULTY/STUDENT mode)."""
    active_role = dev_ctx["active_role"]
    if active_role == "HOD":
        return real_user

    fp, sp = ensure_developer_sandbox_profiles(
        real_user, dev_class=dev_ctx["dev_class"], commit=True
    )
    return DevUserProxy(real_user, dev_ctx, real_fp=fp, real_sp=sp)


def serialize_user_response(effective_user, real_user=None, dev_ctx=None):
    """Serialize user for /auth/verify and /developer/switch-role without breaking existing callers."""
    base_user = real_user or effective_user
    is_dev = is_developer_account(base_user)

    role_val = effective_user.role.value if hasattr(effective_user.role, "value") else str(effective_user.role)
    out = {
        "id": effective_user.id,
        "email": effective_user.email,
        "name": effective_user.name,
        "profile_picture": effective_user.profile_picture,
        "role": role_val,
        "push_enabled": effective_user.push_enabled,
        "is_developer": is_dev,
    }

    if is_dev:
        out["base_role"] = "HOD"
        out["developer_context"] = dev_ctx or {
            "active_role": role_val,
            "dev_class": DEFAULT_DEV_CLASS,
            "is_incharge": True,
            "is_coordinator": True,
            "forum_role": DEFAULT_FORUM_ROLE,
        }

    if role_val == "FACULTY" and effective_user.faculty_profile:
        fp = effective_user.faculty_profile
        out["faculty"] = {
            "id": fp.id,
            "designation": fp.designation,
            "classes_handling": list(fp.classes_handling or []),
            "class_incharge_of": fp.class_incharge_of,
            "is_update_coordinator": bool(fp.is_update_coordinator),
        }

    if role_val == "STUDENT" and effective_user.student_profile:
        sp = effective_user.student_profile
        is_forum_member = bool(sp.is_forum_member)
        forum_role = getattr(sp, "forum_role", None) if is_dev else None
        if not is_dev and is_forum_member:
            from ..models.forum_member import ForumMember
            fm = ForumMember.query.filter_by(student_id=sp.id).first()
            if fm:
                forum_role = fm.role
        out["student"] = {
            "id": sp.id,
            "roll_number": sp.roll_number,
            "register_number": sp.register_number,
            "class_name": sp.class_name,
            "is_forum_member": is_forum_member,
            "forum_role": forum_role,
        }

    return out
