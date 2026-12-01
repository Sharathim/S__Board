import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Mail,
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link2,
  Image as ImageIcon,
  Smile,
  FileText,
  File,
  Eye,
  Pencil,
  Send,
  Paperclip,
  Users,
  GraduationCap,
  User,
  Info,
} from "lucide-react";
import { getRecipients, sendMail } from "../../api/mail";
import { useAuth } from "../../context/AuthContext";
import clsx from "clsx";

const POPULAR_EMOJIS = [
  "😊", "😂", "👍", "❤️", "🎉",
  "🔥", "📢", "📌", "✅", "💡",
  "🚀", "👋", "👀", "💻", "📅",
];

const RECIPIENT_OPTIONS = [
  { id: "all", label: "Everyone", desc: "Faculty & students", icon: Users },
  { id: "faculty", label: "Faculty", desc: "All faculty members", icon: GraduationCap },
  { id: "students", label: "Students", desc: "All students", icon: User },
  { id: "custom", label: "Selected", desc: "Specific people", icon: Search },
];

export default function MailComposerModal({ isOpen, onClose }) {
  const { user } = useAuth();

  // Form states
  const [recipientType, setRecipientType] = useState("all");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [attachments, setAttachments] = useState([]);

  // Contacts & selection
  const [recipientsList, setRecipientsList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmails, setSelectedEmails] = useState(new Set());
  const [isLoadingRecipients, setIsLoadingRecipients] = useState(false);

  // View & status states
  const [activeView, setActiveView] = useState("compose"); // "compose" | "preview"
  const [isSending, setIsSending] = useState(false);
  const [alertMsg, setAlertMsg] = useState({ type: "", text: "" });
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Drag states
  const [imageDrag, setImageDrag] = useState(false);
  const [pdfDrag, setPdfDrag] = useState(false);
  const [docDrag, setDocDrag] = useState(false);

  // Refs
  const editorRef = useRef(null);
  const imageInputRef = useRef(null);
  const pdfInputRef = useRef(null);
  const docInputRef = useRef(null);
  const emojiPickerRef = useRef(null);

  // Close emoji picker on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Escape key to close modal
  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [isOpen, onClose]);

  // Fetch recipients & restore draft on open
  useEffect(() => {
    if (!isOpen) return;

    setSubject("");
    setBody("");
    setRecipientType("all");
    setSelectedEmails(new Set());
    setActiveView("compose");
    setAlertMsg({ type: "", text: "" });
    setSearchQuery("");

    setIsLoadingRecipients(true);
    getRecipients()
      .then((res) => {
        setRecipientsList(res.data.recipients || []);
      })
      .catch((err) => {
        console.error("Failed to load contacts list", err);
      })
      .finally(() => setIsLoadingRecipients(false));

    const savedSubject = localStorage.getItem("hive_draft_subject");
    const savedBody = localStorage.getItem("hive_draft_body");
    const savedRecipientType = localStorage.getItem("hive_draft_recipient_type");

    if (savedSubject) setSubject(savedSubject);
    if (savedRecipientType) setRecipientType(savedRecipientType);
    if (savedBody) {
      setBody(savedBody);
      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.innerHTML = savedBody;
        }
      }, 60);
    }
  }, [isOpen]);

  // Restore editor HTML when returning from preview
  useEffect(() => {
    if (isOpen && activeView === "compose" && editorRef.current && editorRef.current.innerHTML !== body) {
      editorRef.current.innerHTML = body;
    }
  }, [activeView, isOpen, body]);

  if (!isOpen) return null;

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  const getFileIcon = (filename) => {
    const ext = filename.split(".").pop().toLowerCase();
    if (["png", "jpg", "jpeg", "webp", "gif"].includes(ext)) {
      return <ImageIcon className="w-4 h-4 text-[#248D37] shrink-0" />;
    }
    if (ext === "pdf") {
      return <FileText className="w-4 h-4 text-rose-500 shrink-0" />;
    }
    return <File className="w-4 h-4 text-emerald-700 shrink-0" />;
  };

  const handleFileDrop = (e, fileType) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    addFiles(files, fileType);
  };

  const addFiles = (files, allowedType) => {
    const newFiles = [];
    for (const file of files) {
      const ext = file.name.split(".").pop().toLowerCase();

      if (allowedType === "image" && !file.type.startsWith("image/")) {
        setAlertMsg({ type: "error", text: "Only image files are allowed in this box." });
        continue;
      }
      if (allowedType === "pdf" && ext !== "pdf") {
        setAlertMsg({ type: "error", text: "Only PDF files are allowed in this box." });
        continue;
      }
      if (
        allowedType === "document" &&
        !["doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "zip"].includes(ext)
      ) {
        setAlertMsg({
          type: "error",
          text: "Only documents (.doc, .docx, .xls, .xlsx, .ppt, .pptx, .txt, .zip) are allowed.",
        });
        continue;
      }

      newFiles.push({
        id: Math.random().toString(36).substring(7),
        name: file.name,
        size: file.size,
        type: file.type,
        fileObject: file,
      });
    }

    if (newFiles.length > 0) {
      setAttachments((prev) => [...prev, ...newFiles]);
    }
  };

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter((file) => file.id !== id));
  };

  const filteredRecipients = recipientsList.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const facultyContacts = filteredRecipients.filter(
    (r) => r.role === "FACULTY" || r.role === "HOD"
  );
  const studentContacts = filteredRecipients.filter((r) => r.role === "STUDENT");

  const toggleSelectEmail = (email) => {
    const updated = new Set(selectedEmails);
    if (updated.has(email)) updated.delete(email);
    else updated.add(email);
    setSelectedEmails(updated);
  };

  const handleSelectAll = () => {
    const updated = new Set(selectedEmails);
    filteredRecipients.forEach((r) => {
      if (r.email) updated.add(r.email);
    });
    setSelectedEmails(updated);
  };

  const handleClearAll = () => {
    const updated = new Set(selectedEmails);
    filteredRecipients.forEach((r) => {
      updated.delete(r.email);
    });
    setSelectedEmails(updated);
  };

  const handleEditorInput = () => {
    setBody(editorRef.current ? editorRef.current.innerHTML : "");
  };

  const handleFormat = (command, value = null) => {
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand(command, false, value);
      handleEditorInput();
    }
  };

  const insertEmoji = (emoji) => {
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand("insertText", false, emoji);
      handleEditorInput();
      setShowEmojiPicker(false);
    }
  };

  // Dynamic Reach
  let reachFaculty = 0;
  let reachStudents = 0;

  if (recipientType === "all") {
    reachFaculty = recipientsList.filter((r) => r.role === "FACULTY" || r.role === "HOD").length;
    reachStudents = recipientsList.filter((r) => r.role === "STUDENT").length;
  } else if (recipientType === "faculty") {
    reachFaculty = recipientsList.filter((r) => r.role === "FACULTY" || r.role === "HOD").length;
  } else if (recipientType === "students") {
    reachStudents = recipientsList.filter((r) => r.role === "STUDENT").length;
  } else if (recipientType === "custom") {
    recipientsList.forEach((r) => {
      if (selectedEmails.has(r.email)) {
        if (r.role === "FACULTY" || r.role === "HOD") reachFaculty++;
        else if (r.role === "STUDENT") reachStudents++;
      }
    });
  }

  const reachTotal = reachFaculty + reachStudents;
  const totalAttachmentsSize = attachments.reduce((sum, file) => sum + file.size, 0);

  const plainCharCount = body
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .trim().length;

  const getRecipientSummaryText = () => {
    if (recipientType === "all") return "Everyone (All Faculty & Students)";
    if (recipientType === "faculty") return "Faculty Members Only";
    if (recipientType === "students") return "Students Only";
    return `Selected Individuals (${selectedEmails.size} selected)`;
  };

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!subject.trim()) {
      setAlertMsg({ type: "error", text: "Please enter a subject line." });
      setActiveView("compose");
      return;
    }
    if (!body.trim() || body === "<br>") {
      setAlertMsg({ type: "error", text: "Please enter message content." });
      setActiveView("compose");
      return;
    }
    if (recipientType === "custom" && selectedEmails.size === 0) {
      setAlertMsg({ type: "error", text: "Please select at least one recipient." });
      setActiveView("compose");
      return;
    }

    setIsSending(true);
    setAlertMsg({ type: "", text: "" });

    const payload = {
      subject,
      body,
      recipient_type: recipientType,
      selected_emails: recipientType === "custom" ? Array.from(selectedEmails) : [],
    };

    try {
      const res = await sendMail(payload);
      setAlertMsg({
        type: "success",
        text: `Message sent to ${res.data.recipient_count} recipient(s).`,
      });
      setSubject("");
      setBody("");
      if (editorRef.current) editorRef.current.innerHTML = "";
      setSelectedEmails(new Set());
      setAttachments([]);
      localStorage.removeItem("hive_draft_subject");
      localStorage.removeItem("hive_draft_body");
      localStorage.removeItem("hive_draft_recipient_type");

      setTimeout(() => {
        onClose();
      }, 1600);
    } catch (err) {
      const errorMsg = err.response?.data?.error || "Failed to send message. Verify connection.";
      setAlertMsg({ type: "error", text: errorMsg });
    } finally {
      setIsSending(false);
    }
  };

  const handleSaveDraft = () => {
    localStorage.setItem("hive_draft_subject", subject);
    localStorage.setItem("hive_draft_body", body);
    localStorage.setItem("hive_draft_recipient_type", recipientType);
    setAlertMsg({ type: "success", text: "Draft saved." });
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-[#101C13]/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 lg:p-6 animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="In-App Mail"
        className="w-full sm:max-w-[980px] h-[92dvh] sm:h-auto sm:max-h-[90dvh] rounded-t-[26px] sm:rounded-[26px] bg-gradient-to-b from-[#FBFDF8] to-[#F4F8EE] border border-[#DCE8CE] shadow-[0_24px_64px_-16px_rgba(16,42,22,0.34)] flex flex-col overflow-hidden select-none font-['Plus_Jakarta_Sans','Inter',sans-serif]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Botanical Emerald Accent Bar */}
        <div className="h-1 bg-gradient-to-r from-[#4AB45B] via-[#248D37] to-[#0E6620] shrink-0" />

        {/* ── Pinned Modal Header ── */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3 shrink-0 bg-[#FBFDF8]/95 border-b border-[#E2EBD9]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-[#EBF7DC] border border-[#D4E9BC] text-[#1E6E2D] shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-[#15241A] tracking-tight leading-none truncate">
                Department Mail
              </h2>
              <p className="text-[11px] text-[#5E6F63] font-medium mt-1 truncate">
                Email &amp; in-app broadcast
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Compose / Preview Segmented Toggle */}
            <div className="flex items-center bg-[#EFF4E8] border border-[#DCE8CE] rounded-full p-0.5">
              <button
                type="button"
                onClick={() => setActiveView("compose")}
                className={clsx(
                  "px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer",
                  activeView === "compose"
                    ? "bg-[#248D37] text-white shadow-sm"
                    : "text-[#4D5F53] hover:text-[#15241A]"
                )}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Compose</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveView("preview")}
                className={clsx(
                  "px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer",
                  activeView === "preview"
                    ? "bg-[#248D37] text-white shadow-sm"
                    : "text-[#4D5F53] hover:text-[#15241A]"
                )}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#5E6F63] hover:bg-[#E7F0DF] hover:text-[#15241A] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ── Scrollable Content Body ── */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5">
          {alertMsg.text && (
            <div
              className={clsx(
                "mb-4 p-3 rounded-2xl border flex items-center gap-2.5 text-xs font-semibold",
                alertMsg.type === "success"
                  ? "bg-[#EBF7DC] border-[#CBE2B8] text-[#175724]"
                  : "bg-rose-50 border-rose-200 text-rose-700"
              )}
            >
              {alertMsg.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 text-[#248D37] shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              )}
              <span className="flex-1">{alertMsg.text}</span>
              <button
                type="button"
                onClick={() => setAlertMsg({ type: "", text: "" })}
                className="p-1 rounded-full hover:bg-black/5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {activeView === "compose" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT: Subject, Message Editor & Attachments */}
              <div className="lg:col-span-8 space-y-4">
                {/* Subject */}
                <div>
                  <label className="block text-[11px] font-bold text-[#4D5F53] uppercase tracking-wider mb-1.5">
                    Subject
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Enter mail subject..."
                      value={subject}
                      onChange={(e) => setSubject(e.target.value.slice(0, 120))}
                      className="w-full bg-white border border-[#DCE8CE] hover:border-[#BED4AC] focus:border-[#248D37] focus:ring-2 focus:ring-[#248D37]/15 rounded-2xl py-2.5 pl-4 pr-16 text-sm font-semibold text-[#15241A] placeholder:text-[#86978B] focus:outline-none transition-all"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] text-[#7A8D80] font-bold tabular-nums">
                      {subject.length}/120
                    </span>
                  </div>
                </div>

                {/* Rich Text Editor */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-bold text-[#4D5F53] uppercase tracking-wider">
                      Message
                    </label>
                    <span className="text-[10.5px] font-semibold text-[#7A8D80] tabular-nums">
                      {plainCharCount} / 5000
                    </span>
                  </div>

                  <div className="border border-[#DCE8CE] focus-within:border-[#248D37] focus-within:ring-2 focus-within:ring-[#248D37]/15 rounded-2xl bg-white overflow-hidden transition-all">
                    {/* Toolbar */}
                    <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-[#E6EFE0] bg-[#F4F8EE] flex-wrap">
                      <div className="flex items-center gap-0.5 flex-wrap">
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleFormat("bold")}
                          title="Bold"
                          className="p-1.5 text-[#3B5241] hover:text-[#15241A] hover:bg-[#E1EED4] rounded-lg transition-colors cursor-pointer"
                        >
                          <Bold className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleFormat("italic")}
                          title="Italic"
                          className="p-1.5 text-[#3B5241] hover:text-[#15241A] hover:bg-[#E1EED4] rounded-lg transition-colors cursor-pointer"
                        >
                          <Italic className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleFormat("underline")}
                          title="Underline"
                          className="p-1.5 text-[#3B5241] hover:text-[#15241A] hover:bg-[#E1EED4] rounded-lg transition-colors cursor-pointer"
                        >
                          <Underline className="w-4 h-4" />
                        </button>

                        <div className="w-px h-4 bg-[#D4E1C8] mx-1.5" />

                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleFormat("insertUnorderedList")}
                          title="Bulleted List"
                          className="p-1.5 text-[#3B5241] hover:text-[#15241A] hover:bg-[#E1EED4] rounded-lg transition-colors cursor-pointer"
                        >
                          <List className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleFormat("insertOrderedList")}
                          title="Numbered List"
                          className="p-1.5 text-[#3B5241] hover:text-[#15241A] hover:bg-[#E1EED4] rounded-lg transition-colors cursor-pointer"
                        >
                          <ListOrdered className="w-4 h-4" />
                        </button>

                        <div className="w-px h-4 bg-[#D4E1C8] mx-1.5" />

                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            const url = prompt("Enter Link URL (e.g. https://example.com):");
                            if (url) handleFormat("createLink", url);
                          }}
                          title="Insert Link"
                          className="p-1.5 text-[#3B5241] hover:text-[#15241A] hover:bg-[#E1EED4] rounded-lg transition-colors cursor-pointer"
                        >
                          <Link2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => {
                            const url = prompt("Enter Image URL:");
                            if (url) handleFormat("insertImage", url);
                          }}
                          title="Insert Image URL"
                          className="p-1.5 text-[#3B5241] hover:text-[#15241A] hover:bg-[#E1EED4] rounded-lg transition-colors cursor-pointer"
                        >
                          <ImageIcon className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Emoji Picker */}
                      <div className="relative" ref={emojiPickerRef}>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => setShowEmojiPicker((v) => !v)}
                          title="Insert Emoji"
                          className="p-1.5 text-[#3B5241] hover:text-[#15241A] hover:bg-[#E1EED4] rounded-lg transition-colors cursor-pointer"
                        >
                          <Smile className="w-4 h-4" />
                        </button>

                        {showEmojiPicker && (
                          <div className="absolute right-0 top-full mt-2 bg-white border border-[#DCE8CE] rounded-2xl shadow-xl p-2 grid grid-cols-5 gap-1 w-48 z-50">
                            {POPULAR_EMOJIS.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => insertEmoji(emoji)}
                                className="w-8 h-8 flex items-center justify-center text-sm rounded-lg hover:bg-[#EBF7DC] active:scale-90 transition-all cursor-pointer"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Editable Body */}
                    <div className="relative min-h-[160px] sm:min-h-[190px] max-h-[260px] overflow-y-auto">
                      {body.trim() === "" && (
                        <div className="absolute top-3.5 left-4 text-[#86978B] pointer-events-none select-none text-xs font-medium">
                          Write your message here...
                        </div>
                      )}
                      <div
                        ref={editorRef}
                        contentEditable
                        onInput={handleEditorInput}
                        className="w-full min-h-[160px] sm:min-h-[190px] px-4 py-3.5 focus:outline-none text-xs sm:text-[13px] leading-relaxed text-[#15241A] font-medium prose max-w-none select-text"
                      />
                    </div>
                  </div>
                </div>

                {/* Attachments */}
                <div>
                  <label className="block text-[11px] font-bold text-[#4D5F53] uppercase tracking-wider mb-1.5">
                    Attachments
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {/* Images */}
                    <div
                      onClick={() => imageInputRef.current?.click()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setImageDrag(true);
                      }}
                      onDragLeave={() => setImageDrag(false)}
                      onDrop={(e) => {
                        setImageDrag(false);
                        handleFileDrop(e, "image");
                      }}
                      className={clsx(
                        "flex items-center gap-3 p-3 border border-dashed rounded-2xl cursor-pointer transition-all bg-white/80 hover:bg-[#EFF7E5]/60",
                        imageDrag ? "border-[#248D37] bg-[#EBF7DC]/70" : "border-[#D3E1C7]"
                      )}
                    >
                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => addFiles(Array.from(e.target.files), "image")}
                      />
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-[#EBF7DC] text-[#1E6E2D] shrink-0">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#15241A] truncate">Images</div>
                        <div className="text-[10px] text-[#647769]">JPG, PNG, GIF</div>
                      </div>
                    </div>

                    {/* PDF */}
                    <div
                      onClick={() => pdfInputRef.current?.click()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setPdfDrag(true);
                      }}
                      onDragLeave={() => setPdfDrag(false)}
                      onDrop={(e) => {
                        setPdfDrag(false);
                        handleFileDrop(e, "pdf");
                      }}
                      className={clsx(
                        "flex items-center gap-3 p-3 border border-dashed rounded-2xl cursor-pointer transition-all bg-white/80 hover:bg-[#EFF7E5]/60",
                        pdfDrag ? "border-[#248D37] bg-[#EBF7DC]/70" : "border-[#D3E1C7]"
                      )}
                    >
                      <input
                        ref={pdfInputRef}
                        type="file"
                        accept=".pdf"
                        multiple
                        className="hidden"
                        onChange={(e) => addFiles(Array.from(e.target.files), "pdf")}
                      />
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-[#EBF7DC] text-[#1E6E2D] shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#15241A] truncate">PDF</div>
                        <div className="text-[10px] text-[#647769]">Up to 10MB</div>
                      </div>
                    </div>

                    {/* Documents */}
                    <div
                      onClick={() => docInputRef.current?.click()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDocDrag(true);
                      }}
                      onDragLeave={() => setDocDrag(false)}
                      onDrop={(e) => {
                        setDocDrag(false);
                        handleFileDrop(e, "document");
                      }}
                      className={clsx(
                        "flex items-center gap-3 p-3 border border-dashed rounded-2xl cursor-pointer transition-all bg-white/80 hover:bg-[#EFF7E5]/60",
                        docDrag ? "border-[#248D37] bg-[#EBF7DC]/70" : "border-[#D3E1C7]"
                      )}
                    >
                      <input
                        ref={docInputRef}
                        type="file"
                        accept=".doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip"
                        multiple
                        className="hidden"
                        onChange={(e) => addFiles(Array.from(e.target.files), "document")}
                      />
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-[#EBF7DC] text-[#1E6E2D] shrink-0">
                        <Paperclip className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#15241A] truncate">Documents</div>
                        <div className="text-[10px] text-[#647769]">DOC, PPT, ZIP</div>
                      </div>
                    </div>
                  </div>

                  {attachments.length > 0 && (
                    <div className="mt-3 space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-bold uppercase text-[#5E6F63] tracking-wider">
                        <span>Attached ({attachments.length})</span>
                        <span>{formatFileSize(totalAttachmentsSize)}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {attachments.map((file) => (
                          <div
                            key={file.id}
                            className="flex items-center justify-between gap-2.5 p-2.5 bg-white border border-[#DCE8CE] rounded-xl"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-7 h-7 rounded-lg bg-[#EFF7E5] flex items-center justify-center shrink-0">
                                {getFileIcon(file.name)}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#15241A] truncate">
                                  {file.name}
                                </div>
                                <div className="text-[10px] text-[#647769]">
                                  {formatFileSize(file.size)}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeAttachment(file.id)}
                              className="p-1 text-[#647769] hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT: Recipients & Estimated Reach */}
              <div className="lg:col-span-4 space-y-4 lg:border-l lg:border-[#E2EBD9] lg:pl-5">
                <div>
                  <label className="block text-[11px] font-bold text-[#4D5F53] uppercase tracking-wider mb-2">
                    Recipients
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                    {RECIPIENT_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const isActive = recipientType === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setRecipientType(opt.id)}
                          className={clsx(
                            "w-full p-3 border rounded-2xl flex items-center justify-between gap-3 text-left transition-all cursor-pointer",
                            isActive
                              ? "border-[#248D37] bg-[#EBF7DC]/70 shadow-sm"
                              : "border-[#DCE8CE] bg-white hover:bg-[#F6FAF1]"
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={clsx(
                                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors",
                                isActive
                                  ? "bg-[#248D37] text-white"
                                  : "bg-[#F1F6EA] text-[#3B5241]"
                              )}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#15241A] truncate">
                                {opt.label}
                              </div>
                              <div className="text-[10.5px] text-[#5E6F63] truncate">
                                {opt.desc}
                              </div>
                            </div>
                          </div>

                          <div
                            className={clsx(
                              "w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-all",
                              isActive
                                ? "border-[#248D37] bg-[#248D37]"
                                : "border-[#C2D2B4] bg-white"
                            )}
                          >
                            {isActive && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Inline Custom Recipient Checklist (Works on Mobile & Desktop) */}
                {recipientType === "custom" && (
                  <div className="bg-white border border-[#DCE8CE] p-3 rounded-2xl space-y-2.5">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#647769]" />
                      <input
                        type="text"
                        placeholder="Filter contacts..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[#F7FAF3] border border-[#DCE8CE] focus:border-[#248D37] rounded-xl py-1.5 pl-8 pr-3 text-xs text-[#15241A] placeholder:text-[#86978B] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10.5px] font-bold text-[#1D632B] px-1">
                      <button type="button" onClick={handleSelectAll} className="hover:underline cursor-pointer">
                        Select All
                      </button>
                      <button type="button" onClick={handleClearAll} className="text-[#5E6F63] hover:text-[#15241A] cursor-pointer">
                        Clear All
                      </button>
                    </div>

                    <div className="max-h-[180px] overflow-y-auto space-y-3 pr-1">
                      {isLoadingRecipients ? (
                        <div className="flex justify-center py-5">
                          <Loader2 className="w-5 h-5 text-[#248D37] animate-spin" />
                        </div>
                      ) : (
                        <>
                          {facultyContacts.length > 0 && (
                            <div>
                              <div className="text-[9.5px] font-bold text-[#5E6F63] uppercase tracking-wider mb-1 px-1">
                                Faculty ({facultyContacts.length})
                              </div>
                              <div className="space-y-1">
                                {facultyContacts.map((rec) => (
                                  <label
                                    key={rec.id}
                                    className="flex items-center gap-2 py-1.5 px-1.5 rounded-lg hover:bg-[#F3F7EE] cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={selectedEmails.has(rec.email)}
                                      onChange={() => toggleSelectEmail(rec.email)}
                                      className="rounded border-[#C2D2B4] accent-[#248D37] w-3.5 h-3.5 shrink-0"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <div className="text-xs font-bold text-[#15241A] truncate">
                                        {rec.name}
                                      </div>
                                      <div className="text-[10px] text-[#647769] truncate">
                                        {rec.email}
                                      </div>
                                    </div>
                                  </label>
                                ))}
                              </div>
                            </div>
                          )}

                          {studentContacts.length > 0 && (
                            <div>
                              <div className="text-[9.5px] font-bold text-[#5E6F63] uppercase tracking-wider mb-1 px-1">
                                Students ({studentContacts.length})
                              </div>
                              <div className="space-y-1">
                                {studentContacts.map((rec) => (
                                  <label
                                    key={rec.id}
                                    className="flex items-center gap-2 py-1.5 px-1.5 rounded-lg hover:bg-[#F3F7EE] cursor-pointer"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={selectedEmails.has(rec.email)}
                                      onChange={() => toggleSelectEmail(rec.email)}
                                      className="rounded border-[#C2D2B4] accent-[#248D37] w-3.5 h-3.5 shrink-0"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <div className="text-xs font-bold text-[#15241A] truncate">
                                        {rec.name}
                                      </div>
                                      <div className="text-[10px] text-[#647769] truncate">
                                        {rec.email}
                                      </div>
                                    </div>
                                  </label>
                                ))}
                              </div>
                            </div>
                          )}

                          {filteredRecipients.length === 0 && (
                            <div className="text-center py-4 text-xs text-[#647769] font-medium">
                              No matching contacts
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Estimated Reach Card */}
                <div className="bg-white border border-[#DCE8CE] rounded-2xl p-3.5 space-y-2">
                  <div className="text-[11px] font-bold text-[#4D5F53] uppercase tracking-wider">
                    Estimated Reach
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between items-center text-[#5E6F63]">
                      <span>Faculty</span>
                      <span className="font-bold text-[#15241A] tabular-nums">{reachFaculty}</span>
                    </div>
                    <div className="flex justify-between items-center text-[#5E6F63]">
                      <span>Students</span>
                      <span className="font-bold text-[#15241A] tabular-nums">{reachStudents}</span>
                    </div>
                    <div className="h-px bg-[#E6EFE0] my-1.5" />
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-[#15241A]">Total</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EBF7DC] text-[#1D632B] font-extrabold text-xs tabular-nums">
                        {reachTotal}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Delivery Note */}
                <div className="p-3 bg-[#EFF7E5] border border-[#D4E9BC] rounded-2xl text-[11px] font-medium text-[#1F562A] flex items-start gap-2 leading-snug">
                  <Info className="w-4 h-4 text-[#248D37] shrink-0 mt-0.5" />
                  <span>Delivered as email and in-app notification.</span>
                </div>
              </div>
            </div>
          ) : (
            /* PREVIEW VIEW */
            <div className="max-w-[640px] mx-auto bg-white rounded-3xl shadow-sm border border-[#DCE8CE] overflow-hidden">
              <div className="bg-gradient-to-b from-[#3B9A48] via-[#247D33] to-[#135F22] p-5 sm:p-6 text-center text-white">
                <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
                  HIVE Department Mail
                </h3>
                <div className="inline-block mt-2 px-3 py-1 bg-white/15 rounded-full text-[10px] font-bold tracking-wider uppercase">
                  From {user?.name || "Administrator"} ({user?.role || "HOD"})
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="border-b border-[#E6EFE0] pb-3">
                  <span className="text-[10px] font-bold text-[#647769] uppercase tracking-wider block">
                    Subject
                  </span>
                  <h4 className="text-base font-extrabold text-[#15241A] mt-0.5">
                    {subject || "(No Subject)"}
                  </h4>
                </div>

                <div
                  className="text-xs sm:text-sm leading-relaxed text-[#2C3C31] min-h-[150px] whitespace-pre-wrap prose max-w-none"
                  dangerouslySetInnerHTML={{
                    __html:
                      body ||
                      "<p class='text-[#86978B] italic'>No message content provided.</p>",
                  }}
                />

                <div className="border-t border-[#E6EFE0] pt-3">
                  <span className="text-[10px] font-bold text-[#647769] uppercase tracking-wider block">
                    Recipients
                  </span>
                  <div className="text-xs font-bold text-[#15241A] mt-0.5">
                    {getRecipientSummaryText()}
                  </div>
                </div>

                {attachments.length > 0 && (
                  <div className="border-t border-[#E6EFE0] pt-3">
                    <span className="text-[10px] font-bold text-[#647769] uppercase tracking-wider block mb-2">
                      Attachments ({attachments.length})
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {attachments.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center gap-2 p-2 bg-[#F7FAF3] border border-[#DCE8CE] rounded-xl text-[11px] font-semibold text-[#15241A]"
                        >
                          {getFileIcon(file.name)}
                          <span className="truncate flex-1">{file.name}</span>
                          <span className="text-[#647769] shrink-0">
                            {formatFileSize(file.size)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Pinned Modal Footer ── */}
        <div className="px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-2 shrink-0 bg-[#FBFDF8] border-t border-[#E2EBD9]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 sm:px-4 py-2 text-xs font-bold text-[#5E6F63] hover:text-[#15241A] hover:bg-[#EFF4E8] rounded-full transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              className="px-3.5 sm:px-4 py-2 text-xs font-bold text-[#1D632B] bg-white border border-[#DCE8CE] hover:bg-[#EBF7DC] rounded-full transition-colors cursor-pointer"
            >
              Save Draft
            </button>
          </div>

          <button
            type="button"
            onClick={handleSend}
            disabled={isSending}
            className="botanical-emerald-btn px-5 py-2.5 text-xs font-bold rounded-full flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {isSending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>Send Mail</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
