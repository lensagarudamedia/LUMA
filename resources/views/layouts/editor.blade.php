{{-- Layout fullscreen untuk Slides Editor (tanpa dock/header aplikasi) --}}
<!DOCTYPE html>
<html lang="id">
<head>
    @include('partials.head-assets')
    <title>@yield('title', 'Slides Editor') — Lensagram Hub</title>
</head>
<body class="bg-light-surface-subtle dark:bg-dark-canvas text-light-on-canvas dark:text-dark-on-canvas font-body antialiased transition-colors duration-state-change ease-state-change">
  @yield('content')
</body>
</html>
