<script lang='ts'>
    // import type { PageData } from './$types'
    
    // export const data
</script>

<template lang='pug'>
    a(href='/')
        button Goto Home Page
    a(
        href='https://myaccount.google.com/connections?continue=https%3A%2F%2Fmyaccount.google.com%2Fdata-and-privacy%3Futm_source%3Dchrome-profile-chooser&utm_source=chrome-profile-chooser'
        target='_blank'
    )
        button Reset OAuth
</template>

<style lang='sass'>
    a:first-child
        display: block
        margin-bottom: 10px
</style>