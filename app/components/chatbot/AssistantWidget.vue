<script setup lang="ts">
// Bottom-right deterministic assistant FAB & Adyen-inspired chat panel (zero LLM, zero heavy blur)
// Tombol FAB asisten deterministik pojok kanan bawah & panel chat presisi ala Adyen (tanpa LLM)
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

watch(() => chatbot.messages.value.length, scrollToBottom)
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
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3">
    <!-- Chat drawer panel | Panel obrolan responsif -->
    <Transition name="fade">
      <div
        v-if="chatbot.isOpen.value"
        class="w-[calc(100vw-2rem)] max-w-[388px] h-[min(76vh,540px)] flex flex-col overflow-hidden rounded-[8px] border border-[#001222]/15 bg-white shadow-[0_16px_40px_rgba(0,18,34,0.16)]"
        role="dialog"
        :aria-label="t('chatbot.title')"
      >
        <!-- Header -->
        <div class="flex items-center justify-between gap-3 bg-[#001222] px-4 py-3 text-white border-b border-[#00d16a]/40 shrink-0">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="h-2 w-2 rounded-[1px] bg-[#00d16a]" />
              <span class="mono-eyebrow text-[#00d16a] truncate">{{ t('chatbot.eyebrow') }}</span>
            </div>
            <h2 class="text-sm font-bold leading-snug truncate mt-0.5">{{ t('chatbot.title') }}</h2>
          </div>

          <div class="flex items-center gap-1 shrink-0">
            <button
              type="button"
              class="p-1.5 rounded-[6px] text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              :title="t('chatbot.reset')"
              :aria-label="t('chatbot.reset')"
              @click="chatbot.resetConversation()"
            >
              <UIcon name="i-lucide-rotate-ccw" class="h-4 w-4" />
            </button>
            <button
              type="button"
              class="p-1.5 rounded-[6px] text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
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
          class="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#fcfcfb]"
        >
          <div
            v-for="msg in chatbot.messages.value"
            :key="msg.id"
            class="flex flex-col"
            :class="msg.sender === 'user' ? 'items-end' : 'items-start'"
          >
            <div
              class="max-w-[90%] rounded-[8px] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line"
              :class="msg.sender === 'user'
                ? 'bg-[#001222] text-white'
                : 'bg-white text-[#001222] border border-[#e2e5e8]'"
            >
              <div
                v-if="msg.sender === 'bot' && msg.tag"
                class="flex items-center justify-between gap-2 mb-1.5"
              >
                <span class="mono-eyebrow text-[#00a854] !text-[10px]">{{ msg.tag }}</span>
                <span
                  v-if="typeof msg.confidence === 'number'"
                  class="mono-eyebrow text-[#64748b] tabular !text-[10px]"
                >
                  {{ msg.confidence }}%
                </span>
              </div>
              <p>{{ msg.text }}</p>
            </div>

            <!-- Actionable follow-up / disambiguation chips -->
            <div
              v-if="msg.sender === 'bot' && msg.chips?.length"
              class="mt-2 flex flex-wrap gap-1.5 max-w-[96%]"
            >
              <button
                v-for="chip in msg.chips"
                :key="`${msg.id}-${chip.id}`"
                type="button"
                class="rounded-[6px] border border-[#d0d7de] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#001222] hover:border-[#00a854] hover:text-[#00a854] transition-colors cursor-pointer"
                @click="chatbot.sendChip(chip)"
              >
                {{ chip.label }}
              </button>
            </div>
          </div>
        </div>

        <!-- Input bar -->
        <form
          class="flex items-center gap-2 border-t border-[#e2e5e8] bg-white px-3 py-2.5 shrink-0"
          @submit.prevent="handleSubmit"
        >
          <input
            ref="inputEl"
            v-model="inputText"
            type="text"
            class="flex-1 min-w-0 rounded-[6px] border border-[#d0d7de] bg-[#fcfcfb] px-3 py-2 text-[13px] text-[#001222] placeholder:text-[#64748b] focus:border-[#001222] focus:outline-none"
            :placeholder="t('chatbot.placeholder')"
            autocomplete="off"
          >
          <button
            type="submit"
            class="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-[#001222] text-white hover:bg-[#0a2239] disabled:opacity-40 transition-colors cursor-pointer"
            :disabled="!inputText.trim()"
            :aria-label="t('chatbot.send')"
          >
            <UIcon name="i-lucide-send-horizontal" class="h-4 w-4" />
          </button>
        </form>
      </div>
    </Transition>

    <!-- Bottom-right FAB button | Tombol FAB pojok kanan bawah -->
    <button
      type="button"
      class="group inline-flex items-center gap-2.5 rounded-[8px] border border-[#001222] bg-[#001222] px-4 py-3 text-white shadow-[0_8px_24px_rgba(0,18,34,0.2)] hover:bg-[#0a2239] transition-colors cursor-pointer"
      :aria-expanded="chatbot.isOpen.value"
      :aria-label="chatbot.isOpen.value ? t('common.close') : t('chatbot.fabLabel')"
      @click="chatbot.toggleOpen()"
    >
      <span class="relative flex h-2.5 w-2.5 shrink-0">
        <span class="h-2.5 w-2.5 rounded-[2px] bg-[#00d16a]" />
      </span>
      <UIcon
        :name="chatbot.isOpen.value ? 'i-lucide-x' : 'i-lucide-message-square'"
        class="h-4 w-4 text-white"
      />
      <span class="text-xs font-semibold tracking-wide hidden sm:inline">
        {{ chatbot.isOpen.value ? t('common.close') : t('chatbot.fabLabel') }}
      </span>
    </button>
  </div>
</template>
