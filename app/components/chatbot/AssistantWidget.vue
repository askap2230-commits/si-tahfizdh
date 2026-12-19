<script setup lang="ts">
// Minimalist bottom-right assistant FAB & chat panel (no green boxes, no AI slop, smooth typing)
// Tombol FAB asisten minimalis pojok kanan bawah & panel chat bersih (tanpa kotak hijau & anti AI slop)
const chatbot = useChatbot()
const { t } = useI18n()

const inputText = ref('')
const scrollEl = ref<HTMLElement | null>(null)
const inputEl = ref<HTMLInputElement | null>(null)

function scrollToBottom() {
  nextTick(() => {
    if (scrollEl.value) {
      scrollEl.value.scrollTop = scrollEl.value.scrollHeight
    }
  })
}

watch(
  () => [
    chatbot.messages.value.length,
    chatbot.messages.value[chatbot.messages.value.length - 1]?.text,
    chatbot.isThinking.value,
  ],
  scrollToBottom,
)

watch(() => chatbot.isOpen.value, (open) => {
  if (open) {
    scrollToBottom()
    nextTick(() => inputEl.value?.focus())
  }
})

function handleSubmit() {
  if (!inputText.value.trim()) return
  chatbot.sendMessage(inputText.value)
  inputText.value = ''
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && chatbot.isOpen.value) {
    chatbot.close()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  chatbot.flushStreaming()
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2.5">
    <!-- Minimalist chat panel | Panel chat minimalis -->
    <Transition name="fade">
      <div
        v-if="chatbot.isOpen.value"
        class="w-[calc(100vw-2rem)] max-w-[380px] h-[min(74vh,520px)] flex flex-col overflow-hidden rounded-[14px] border border-[#e2e5e8] bg-white shadow-[0_14px_36px_rgba(0,18,34,0.14)]"
        role="dialog"
        :aria-label="t('chatbot.title')"
      >
        <!-- Clean minimalist header (no green bar, no green square) -->
        <div class="flex items-center justify-between gap-3 bg-[#001222] px-4 py-3 text-white shrink-0">
          <div class="min-w-0">
            <h2 class="text-sm font-semibold leading-tight truncate">{{ t('chatbot.title') }}</h2>
            <p class="text-[11px] text-white/65 leading-tight mt-0.5 truncate">{{ t('chatbot.subtitle') }}</p>
          </div>

          <div class="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              class="p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              :title="t('chatbot.reset')"
              :aria-label="t('chatbot.reset')"
              @click="chatbot.resetConversation()"
            >
              <UIcon name="i-lucide-rotate-ccw" class="h-4 w-4" />
            </button>
            <button
              type="button"
              class="p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              :title="t('common.close')"
              :aria-label="t('common.close')"
              @click="chatbot.close()"
            >
              <UIcon name="i-lucide-x" class="h-4 w-4" />
            </button>
          </div>
        </div>

        <!-- Messages -->
        <div
          ref="scrollEl"
          class="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#ffffff]"
        >
          <div
            v-for="msg in chatbot.messages.value"
            :key="msg.id"
            class="flex flex-col"
            :class="msg.sender === 'user' ? 'items-end' : 'items-start'"
          >
            <div
              class="max-w-[88%] rounded-[12px] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line"
              :class="msg.sender === 'user'
                ? 'bg-[#001222] text-white rounded-br-[4px]'
                : 'bg-[#f6f5f4] text-[#001222] border border-[#e2e5e8] rounded-bl-[4px]'"
              @click="msg.isStreaming && chatbot.flushStreaming()"
            >
              <span
                v-if="msg.sender === 'bot' && msg.tag && msg.mode !== 'welcome'"
                class="block text-[10px] font-semibold uppercase tracking-wider text-[#64748b] mb-1"
              >
                {{ msg.tag }}
              </span>
              <span>{{ msg.text }}</span>
              <span
                v-if="msg.isStreaming"
                class="inline-block w-[2px] h-[1em] ml-0.5 align-middle bg-[#001222] animate-pulse"
              />
            </div>

            <!-- Follow-up chips appear once streaming completes -->
            <div
              v-if="msg.sender === 'bot' && !msg.isStreaming && msg.chips?.length"
              class="mt-2 flex flex-wrap gap-1.5 max-w-[96%]"
            >
              <button
                v-for="chip in msg.chips"
                :key="`${msg.id}-${chip.id}`"
                type="button"
                class="rounded-full border border-[#d0d7de] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#334155] hover:border-[#001222] hover:text-[#001222] transition-colors cursor-pointer"
                @click="chatbot.sendChip(chip)"
              >
                {{ chip.label }}
              </button>
            </div>
          </div>

          <!-- Adaptive thinking indicator | Indikator berpikir halus -->
          <div v-if="chatbot.isThinking.value" class="flex items-start">
            <div class="inline-flex items-center gap-1 rounded-[12px] rounded-bl-[4px] border border-[#e2e5e8] bg-[#f6f5f4] px-3.5 py-3">
              <span class="h-1.5 w-1.5 rounded-full bg-[#64748b] animate-bounce [animation-delay:-0.25s]" />
              <span class="h-1.5 w-1.5 rounded-full bg-[#64748b] animate-bounce [animation-delay:-0.12s]" />
              <span class="h-1.5 w-1.5 rounded-full bg-[#64748b] animate-bounce" />
            </div>
          </div>
        </div>

        <!-- Clean input bar -->
        <form
          class="flex items-center gap-2 border-t border-[#e2e5e8] bg-white px-3 py-2.5 shrink-0"
          @submit.prevent="handleSubmit"
        >
          <input
            ref="inputEl"
            v-model="inputText"
            type="text"
            class="flex-1 min-w-0 rounded-full border border-[#d0d7de] bg-[#f8fafc] px-3.5 py-2 text-[13px] text-[#001222] placeholder:text-[#64748b] focus:border-[#001222] focus:bg-white focus:outline-none transition-colors"
            :placeholder="t('chatbot.placeholder')"
            autocomplete="off"
          >
          <button
            type="submit"
            class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#001222] text-white hover:bg-[#0f2942] disabled:opacity-35 transition-colors cursor-pointer"
            :disabled="!inputText.trim()"
            :aria-label="t('chatbot.send')"
          >
            <UIcon name="i-lucide-arrow-up" class="h-4 w-4" />
          </button>
        </form>
      </div>
    </Transition>

    <!-- Minimalist pill/circle FAB button (no green box) -->
    <button
      type="button"
      class="inline-flex items-center gap-2 rounded-full bg-[#001222] px-4 py-3 text-white shadow-[0_8px_22px_rgba(0,18,34,0.22)] hover:bg-[#0f2942] transition-colors cursor-pointer"
      :aria-expanded="chatbot.isOpen.value"
      :aria-label="chatbot.isOpen.value ? t('common.close') : t('chatbot.fabLabel')"
      @click="chatbot.toggleOpen()"
    >
      <UIcon
        :name="chatbot.isOpen.value ? 'i-lucide-x' : 'i-lucide-message-circle'"
        class="h-4 w-4"
      />
      <span class="text-xs font-semibold hidden sm:inline">
        {{ chatbot.isOpen.value ? t('common.close') : t('chatbot.fabLabel') }}
      </span>
    </button>
  </div>
</template>
