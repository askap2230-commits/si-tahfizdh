<script setup lang="ts">
// Default layout for public marketing/landing views | Layout default untuk tampilan landing publik
</script>

<template>
  <div class="min-h-screen flex flex-col bg-white text-[#001222]">
    <LayoutSiteHeader />
    <main class="flex-1">
      <slot />
    </main>
    <LayoutSiteFooter />
  </div>
</template>
