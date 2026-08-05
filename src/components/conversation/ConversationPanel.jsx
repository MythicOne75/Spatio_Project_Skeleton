import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Bot,
  Check,
  ChevronDown,
  Copy,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  User,
  Wand2,
} from "lucide-react";
import useProjectStore from "../../store/projectStore";
import useStudioStore from "../../store/studioStore";
import {
  FALLBACK_REPLY,
  describeCommand,
  interpretPrompt,
  joinWithAnd,
  runAIPipeline,
} from "../../application/orchestration/runAIPipeline";

const MAX_PROMPT_LENGTH = 2000;
const NEAR_LIMIT_THRESHOLD = 120;
const GROUPING_WINDOW_MS = 5 * 60 * 1000;
const NEAR_BOTTOM_THRESHOLD = 80;
const COPY_FEEDBACK_MS = 1500;
const CLEAR_CONFIRM_MS = 3000;
const TIMESTAMP_REFRESH_MS = 60 * 1000;

const SUGGESTED_PROMPTS = [
  {
    label: "Add stories",
    prompt: "Add 3 more stories to the building.",
  },
  {
    label: "Add parking",
    prompt: "Add 40 parking spaces to the site plan.",
  },
  {
    label: "Optimize ROI",
    prompt: "Optimize the ROI for this project.",
  },
  {
    label: "Design from scratch",
    prompt:
      "Design an 8-story luxury apartment building with rooftop amenities.",
  },
];

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function formatRelativeTime(timestamp) {
  const diff = Date.now() - timestamp;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return "Just now";

  if (diff < hour) {
    const minutes = Math.floor(diff / minute);
    return `${minutes}m ago`;
  }

  if (diff < day) {
    const hours = Math.floor(diff / hour);
    return `${hours}h ago`;
  }

  return new Date(timestamp).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function craftRegeneratedReply(promptText) {
  const result = interpretPrompt(promptText);
  const intent = result.intent;

  if (!result.success || !intent || intent.commands.length === 0) {
    return { text: FALLBACK_REPLY, commandNames: [] };
  }

  const actions = intent.commands.map((command) =>
    describeCommand(command, intent.entities)
  );

  return {
    text: `Here's another take — I'd ${joinWithAnd(actions)}.`,
    commandNames: intent.commands.map((command) => command.name),
  };
}

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    document.execCommand("copy");
    return true;
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

function Avatar({ role }) {
  const isUser = role === "user";
  const isError = role === "error";

  return (
    <div
      className={cx(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
        isUser && "bg-[#A8C6FF] text-white",
        isError && "bg-red-100 text-red-500",
        !isUser && !isError && "bg-[#EEF6FF] text-[#5B8DEF]"
      )}
    >
      {isUser ? (
        <User size={16} />
      ) : isError ? (
        <AlertCircle size={16} />
      ) : (
        <Bot size={16} />
      )}
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-3">
      <Avatar role="assistant" />

      <div className="flex items-center gap-1.5 rounded-3xl bg-gray-100 px-5 py-4">
        <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.3s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.15s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400" />
      </div>
    </div>
  );
}

function ActionPill({ label }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF6FF] px-3 py-1 text-xs font-medium text-[#5B8DEF]">
      <Wand2 size={12} />
      {label}
    </span>
  );
}

function MessageActions({ role, copied, onCopy, onRegenerate, canRegenerate }) {
  return (
    <div className="mt-1.5 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
      <button
        type="button"
        onClick={onCopy}
        className="flex items-center gap-1 rounded-full px-2 py-1 text-xs text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
      >
        {copied ? <Check size={12} /> : <Copy size={12} />}
        {copied ? "Copied" : "Copy"}
      </button>

      {role === "assistant" && canRegenerate && (
        <button
          type="button"
          onClick={onRegenerate}
          className="flex items-center gap-1 rounded-full px-2 py-1 text-xs text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
        >
          <RotateCcw size={12} />
          Regenerate
        </button>
      )}
    </div>
  );
}

function MessageBubble({
  message,
  isGrouped,
  copied,
  onCopy,
  onRegenerate,
  canRegenerate,
}) {
  const isUser = message.role === "user";
  const isError = message.role === "error";

  return (
    <div
      className={cx(
        "group flex items-end gap-3",
        isUser && "flex-row-reverse",
        isGrouped ? "mt-1.5" : "mt-5"
      )}
    >
      {isGrouped ? (
        <div className="w-8 shrink-0" />
      ) : (
        <Avatar role={message.role} />
      )}

      <div className={cx("flex max-w-[75%] flex-col", isUser && "items-end")}>
        <div
          className={cx(
            "rounded-3xl px-5 py-4 text-sm leading-relaxed",
            isUser && "bg-[#A8C6FF] text-white",
            isError && "border border-red-200 bg-red-50 text-red-600",
            !isUser && !isError && "bg-gray-100 text-gray-800"
          )}
        >
          <p className="whitespace-pre-wrap break-words">{message.content}</p>

          {message.commands?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {message.commands.map((name) => (
                <ActionPill key={name} label={name} />
              ))}
            </div>
          )}
        </div>

        {!isGrouped && (
          <span className="mt-1 px-1 text-xs text-gray-400">
            {formatRelativeTime(message.timestamp)}
          </span>
        )}

        <MessageActions
          role={message.role}
          copied={copied}
          onCopy={onCopy}
          onRegenerate={onRegenerate}
          canRegenerate={canRegenerate}
        />
      </div>
    </div>
  );
}

function SuggestedPrompts({ onSelect }) {
  return (
    <div className="mx-auto mt-6 grid max-w-md grid-cols-1 gap-2 sm:grid-cols-2">
      {SUGGESTED_PROMPTS.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => onSelect(item.prompt)}
          className="rounded-2xl border border-gray-200 px-4 py-3 text-left transition hover:border-[#A8C6FF] hover:bg-[#F5F9FF]"
        >
          <div className="text-sm font-medium text-gray-800">{item.label}</div>
          <div className="mt-0.5 truncate text-xs text-gray-400">
            {item.prompt}
          </div>
        </button>
      ))}
    </div>
  );
}

function EmptyState({ onSelectPrompt }) {
  return (
    <div className="mt-12 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF6FF]">
        <Sparkles className="text-[#A8C6FF]" size={24} />
      </div>

      <div className="mt-4 text-gray-400">
        Start by describing what you'd like to build.
      </div>

      <SuggestedPrompts onSelect={onSelectPrompt} />
    </div>
  );
}

function ScrollToBottomButton({ visible, unreadCount, onClick }) {
  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-medium text-gray-600 shadow-md ring-1 ring-gray-200 transition hover:bg-gray-50"
    >
      <ChevronDown size={14} />
      {unreadCount > 0
        ? `${unreadCount} new message${unreadCount > 1 ? "s" : ""}`
        : "Scroll to latest"}
    </button>
  );
}

function Composer({
  prompt,
  onChange,
  onKeyDown,
  onFocus,
  onBlur,
  onSubmit,
  disabled,
  textareaRef,
}) {
  const remaining = MAX_PROMPT_LENGTH - prompt.length;
  const isOverLimit = remaining < 0;
  const showCounter = remaining <= NEAR_LIMIT_THRESHOLD;

  return (
    <form onSubmit={onSubmit} className="border-t border-gray-100 p-5">
      <div className="flex items-end gap-3">
        <textarea
          ref={textareaRef}
          value={prompt}
          onChange={onChange}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder="Describe your project..."
          rows={1}
          className={cx(
            "max-h-40 flex-1 resize-none rounded-3xl border px-6 py-4 text-sm outline-none transition focus:ring-4",
            isOverLimit
              ? "border-red-300 focus:ring-red-100"
              : "border-gray-200 focus:ring-[#D9EAFF]"
          )}
        />

        <button
          type="submit"
          disabled={disabled || isOverLimit || !prompt.trim()}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#A8C6FF] text-white transition hover:bg-[#93B8FF] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
        >
          <Send size={18} />
        </button>
      </div>

      <div className="mt-2 flex items-center justify-between px-1 text-xs text-gray-400">
        <span>Enter to send · Shift+Enter for a new line</span>

        {showCounter && (
          <span className={isOverLimit ? "text-red-500" : "text-gray-400"}>
            {remaining} left
          </span>
        )}
      </div>
    </form>
  );
}

export default function ConversationPanel() {
  const messages = useProjectStore((state) => state.messages);
  const addMessage = useProjectStore((state) => state.addMessage);
  const clearMessages = useProjectStore((state) => state.clearMessages);
  const aiRunActive = useStudioStore((state) => state.aiRunActive);
  const setTyping = useStudioStore((state) => state.setTyping);

  const [prompt, setPrompt] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [isNearBottom, setIsNearBottom] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [, forceTick] = useState(0);

  const textareaRef = useRef(null);
  const scrollRef = useRef(null);
  const bottomRef = useRef(null);
  const copyTimeoutRef = useRef(null);
  const clearTimeoutRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => forceTick((tick) => tick + 1), TIMESTAMP_REFRESH_MS);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(copyTimeoutRef.current);
      clearTimeout(clearTimeoutRef.current);
      clearTimeout(typingTimeoutRef.current);
      setTyping(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [prompt]);

  useEffect(() => {
    if (isNearBottom) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      setUnreadCount(0);
    } else if (messages.length > 0) {
      setUnreadCount((count) => count + 1);
    }
  }, [messages.length, isNearBottom]);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setIsNearBottom(distanceFromBottom < NEAR_BOTTOM_THRESHOLD);
  }, []);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    setIsNearBottom(true);
    setUnreadCount(0);
  }, []);

  const sendPrompt = useCallback(
    (text) => {
      const trimmed = text.trim();
      if (!trimmed || trimmed.length > MAX_PROMPT_LENGTH || aiRunActive) return;

      clearTimeout(typingTimeoutRef.current);
      setTyping(false);
      setPrompt("");
      runAIPipeline(trimmed);
    },
    [aiRunActive, setTyping]
  );

  function handleSubmit(e) {
    e.preventDefault();
    sendPrompt(prompt);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendPrompt(prompt);
    }
  }

  function handlePromptChange(e) {
    setPrompt(e.target.value);
    setTyping(true);
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => setTyping(false), 1500);
  }

  function handleComposerFocus() {
    setTyping(true);
  }

  function handleComposerBlur() {
    clearTimeout(typingTimeoutRef.current);
    setTyping(false);
  }

  function handleSelectSuggestion(suggestion) {
    setPrompt(suggestion);
    textareaRef.current?.focus();
  }

  async function handleCopy(id, content) {
    const ok = await copyToClipboard(content);
    if (!ok) return;

    setCopiedId(id);
    clearTimeout(copyTimeoutRef.current);
    copyTimeoutRef.current = window.setTimeout(
      () => setCopiedId(null),
      COPY_FEEDBACK_MS
    );
  }

  function findPrecedingUserPrompt(index) {
    for (let i = index - 1; i >= 0; i--) {
      if (messages[i].role === "user") return messages[i].content;
    }
    return null;
  }

  function handleRegenerate(index) {
    const previousPrompt = findPrecedingUserPrompt(index);
    if (!previousPrompt) return;

    const { text, commandNames } = craftRegeneratedReply(previousPrompt);

    addMessage({
      id: crypto.randomUUID(),
      role: "assistant",
      content: text,
      commands: commandNames,
      timestamp: Date.now(),
    });
  }

  function handleClearClick() {
    if (!confirmingClear) {
      setConfirmingClear(true);
      clearTimeoutRef.current = window.setTimeout(
        () => setConfirmingClear(false),
        CLEAR_CONFIRM_MS
      );
      return;
    }

    clearTimeout(clearTimeoutRef.current);
    setConfirmingClear(false);
    clearMessages();
  }

  return (
    <div className="flex h-full flex-col rounded-[32px] border border-gray-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-100 px-8 py-6">
        <div className="flex items-center gap-3">
          <Sparkles className="text-[#A8C6FF]" />

          <div>
            <div className="text-lg font-semibold">Design Intelligence</div>
            <div className="text-sm text-gray-500">
              Describe your vision naturally.
            </div>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleClearClick}
            className={cx(
              "flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition",
              confirmingClear
                ? "bg-red-50 text-red-500"
                : "text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            )}
          >
            <Trash2 size={14} />
            {confirmingClear ? "Confirm clear?" : "Clear"}
          </button>
        )}
      </div>

      <div className="relative flex-1 overflow-hidden">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="h-full overflow-y-auto px-6 py-6"
        >
          {messages.length === 0 ? (
            <EmptyState onSelectPrompt={handleSelectSuggestion} />
          ) : (
            messages.map((message, index) => {
              const previous = messages[index - 1];
              const isGrouped =
                previous?.role === message.role &&
                message.timestamp - previous.timestamp < GROUPING_WINDOW_MS;

              return (
                <MessageBubble
                  key={message.id ?? index}
                  message={message}
                  isGrouped={isGrouped}
                  copied={copiedId === (message.id ?? index)}
                  onCopy={() =>
                    handleCopy(message.id ?? index, message.content)
                  }
                  onRegenerate={() => handleRegenerate(index)}
                  canRegenerate={!aiRunActive}
                />
              );
            })
          )}

          {aiRunActive && (
            <div className="mt-5">
              <TypingIndicator />
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <ScrollToBottomButton
          visible={!isNearBottom}
          unreadCount={unreadCount}
          onClick={scrollToBottom}
        />
      </div>

      <Composer
        prompt={prompt}
        onChange={handlePromptChange}
        onKeyDown={handleKeyDown}
        onFocus={handleComposerFocus}
        onBlur={handleComposerBlur}
        onSubmit={handleSubmit}
        disabled={aiRunActive}
        textareaRef={textareaRef}
      />
    </div>
  );
}
