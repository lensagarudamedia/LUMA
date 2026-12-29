{{-- Aset <head> bersama: anti-FOUC theme, Vite, Google Fonts (Plus Jakarta Sans + Inter + Material Symbols) --}}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

{{-- Anti-FOUC: baca preferensi tema sebelum paint pertama --}}
<script>
  try {
    if (localStorage.getItem('lensagram-theme') === 'dark') {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
</script>

@vite(['resources/css/app.css', 'resources/js/app.js'])

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Roboto+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet">
