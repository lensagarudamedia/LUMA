@extends('layouts.editor')

@section('title', 'Slides Editor — ' . $planTitle)

@section('content')
<div x-data="epCanvasEditor" data-plan-id="{{ $planId }}" class="h-screen flex flex-col overflow-hidden">

    {{-- ===== Top Toolbar (compact, icon-first) ===== --}}
    <header class="shrink-0 h-header-h flex items-center gap-xs px-md bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border overflow-x-auto">
        <button type="button" @click="goBack()" title="Kembali ke Papan"
                class="shrink-0 inline-flex items-center gap-xs px-sm py-1 rounded-md text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
            <span class="material-symbols-outlined text-[17px]" aria-hidden="true">arrow_back</span>
            <span class="font-label text-label-sm hidden lg:inline">Kembali</span>
        </button>

        <div class="shrink-0 flex items-center gap-xs min-w-0 max-w-[180px]">
            <span class="material-symbols-outlined text-[17px] text-calm-indigo" aria-hidden="true">view_carousel</span>
            <div class="min-w-0">
                <p class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface truncate leading-tight" x-text="planTitle"></p>
                <p class="font-body text-label-sm text-light-text-muted dark:text-dark-text-muted truncate leading-tight" x-text="clientName"></p>
            </div>
        </div>

        <div class="shrink-0 h-5 w-px bg-light-border dark:bg-dark-border" aria-hidden="true"></div>

        {{-- Alat kanvas (icon-only + tooltip) --}}
        <div class="shrink-0 flex items-center gap-0.5">
            <button type="button" @click="addTextNode()" title="Tambah Teks (klik ganda teks = edit)"
                    class="w-8 h-8 rounded-md inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">title</span>
            </button>
            <button type="button" @click="addRectNode()" title="Tambah Persegi"
                    class="w-8 h-8 rounded-md inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">crop_square</span>
            </button>
            <button type="button" @click="addCircleNode()" title="Tambah Lingkaran"
                    class="w-8 h-8 rounded-md inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">circle</span>
            </button>
            <button type="button" @click="addLineNode()" title="Tambah Garis"
                    class="w-8 h-8 rounded-md inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">horizontal_rule</span>
            </button>
            <button type="button" @click="addArrowNode()" title="Tambah Panah"
                    class="w-8 h-8 rounded-md inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">north_east</span>
            </button>
            <button type="button" @click="openImageDialog()" title="Tambah Gambar (URL)"
                    class="w-8 h-8 rounded-md inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">image</span>
            </button>
            <button type="button" @click="deleteSelected()" title="Hapus Terpilih (Del)"
                    class="w-8 h-8 rounded-md inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-status-revision dark:hover:bg-dark-status-revision hover:text-light-on-status-revision dark:hover:text-dark-on-status-revision transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">delete</span>
            </button>
        </div>

        <div class="shrink-0 h-5 w-px bg-light-border dark:bg-dark-border" aria-hidden="true"></div>

        {{-- Rasio + snap --}}
        <select @change="applyRatio($event.target.value)" title="Rasio aspek"
                class="shrink-0 rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-sm py-1 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-calm-indigo">
            <option value="16:9" :selected="ratio === '16:9'">16:9</option>
            <option value="4:5" :selected="ratio === '4:5'">4:5</option>
            <option value="9:16" :selected="ratio === '9:16'">9:16</option>
            <option value="1:1" :selected="ratio === '1:1'">1:1</option>
        </select>

        <button type="button" @click="snapEnabled = !snapEnabled" :title="snapEnabled ? 'Snap aktif — klik untuk matikan' : 'Snap mati — klik untuk aktifkan'"
                class="shrink-0 w-8 h-8 rounded-md inline-flex items-center justify-center transition-colors duration-state-change"
                :class="snapEnabled ? 'text-calm-indigo bg-light-primary-soft dark:bg-dark-primary-soft' : 'text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle'">
            <span class="material-symbols-outlined text-[17px]" aria-hidden="true">grid_4x4</span>
        </button>

        {{-- Undo / Redo --}}
        <div class="shrink-0 flex items-center gap-0.5">
            <button type="button" @click="undo()" :disabled="!canUndo" title="Urungkan (Ctrl+Z)"
                    class="w-8 h-8 rounded-md inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle disabled:opacity-40 transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">undo</span>
            </button>
            <button type="button" @click="redo()" :disabled="!canRedo" title="Ulangi (Ctrl+Y)"
                    class="w-8 h-8 rounded-md inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle disabled:opacity-40 transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[17px]" aria-hidden="true">redo</span>
            </button>
        </div>

        <div class="flex-1"></div>

        {{-- Impor / Preview / Export / Simpan --}}
        <button type="button" @click="triggerPptxPicker()" title="Impor file .pptx (atau seret file ke kanvas)"
                class="shrink-0 inline-flex items-center gap-xs px-sm py-1 rounded-md border border-light-border dark:border-dark-border text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true" x-text="importing ? 'hourglass_top' : 'upload_file'"></span>
            <span class="hidden md:inline" x-text="importing ? 'Mengimpor...' : 'Impor PPTX'"></span>
        </button>
        <input type="file" accept=".pptx" class="hidden" x-ref="pptxInput" @change="importPptxFile($event.target.files[0])">

        <button type="button" @click="openPresent()" title="Preview slide (Esc keluar)"
                class="shrink-0 inline-flex items-center gap-xs px-sm py-1 rounded-md border border-light-border dark:border-dark-border text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">play_circle</span>
            <span class="hidden lg:inline">Preview</span>
        </button>

        <button type="button" @click="exportPNG()" title="Export slide sebagai PNG"
                class="shrink-0 inline-flex items-center gap-xs px-sm py-1 rounded-md border border-light-border dark:border-dark-border text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">download</span>
            <span class="hidden lg:inline">Export</span>
        </button>

        <button type="button" @click="saveRevision()" title="Simpan revisi ke localStorage"
                class="shrink-0 inline-flex items-center gap-xs px-md py-1 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm shadow-sm hover:opacity-90 transition-opacity duration-state-change">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">save</span>
            Simpan Revisi
        </button>
    </header>

    {{-- ===== Toolbar kontekstual (muncul saat objek dipilih) ===== --}}
    <div x-show="selectedCount > 0" x-cloak x-transition:enter="transition ease-surface-enter duration-surface-enter"
         class="shrink-0 min-h-[38px] flex items-center gap-sm px-md py-0.5 bg-light-surface dark:bg-dark-surface border-b border-light-border dark:border-dark-border overflow-x-auto">

        <template x-if="selectionType === 'text'">
            <div class="flex items-center gap-xs">
                <select x-model="textProps.fontFamily" @change="applyTextProp('fontFamily', textProps.fontFamily)" title="Font"
                        class="rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-xs py-0.5 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-calm-indigo">
                    <template x-for="font in fontsList" :key="font">
                        <option :value="font" :selected="font === textProps.fontFamily" x-text="font"></option>
                    </template>
                </select>

                <div class="flex items-center gap-0.5 rounded border border-light-border dark:border-dark-border px-xs py-0.5">
                    <button type="button" @click="applyTextProp('fontSize', Math.max(8, textProps.fontSize - 2))" class="w-5 h-5 rounded hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle">
                        <span class="material-symbols-outlined text-[13px]" aria-hidden="true">remove</span>
                    </button>
                    <input type="number" min="8" max="200" :value="textProps.fontSize"
                           @change="applyTextProp('fontSize', Number($event.target.value) || 36)"
                           class="w-10 bg-transparent text-center font-label text-label-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none">
                    <button type="button" @click="applyTextProp('fontSize', textProps.fontSize + 2)" class="w-5 h-5 rounded hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle">
                        <span class="material-symbols-outlined text-[13px]" aria-hidden="true">add</span>
                    </button>
                </div>

                <button type="button" @click="toggleTextStyle('bold')" title="Tebal (Ctrl+B)"
                        class="w-7 h-7 rounded font-bold flex items-center justify-center text-label-sm transition-colors duration-state-change"
                        :class="textProps.bold ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft' : 'text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle'">B</button>
                <button type="button" @click="toggleTextStyle('italic')" title="Miring (Ctrl+I)"
                        class="w-7 h-7 rounded italic flex items-center justify-center text-label-sm transition-colors duration-state-change"
                        :class="textProps.italic ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft' : 'text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle'">I</button>
                <button type="button" @click="toggleTextStyle('underline')" title="Garis bawah (Ctrl+U)"
                        class="w-7 h-7 rounded underline flex items-center justify-center text-label-sm transition-colors duration-state-change"
                        :class="textProps.underline ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft' : 'text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle'">U</button>

                <button type="button" @click="applyTextProp('align', 'left')" title="Rata kiri"
                        class="w-7 h-7 rounded flex items-center justify-center transition-colors duration-state-change"
                        :class="textProps.align === 'left' ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft' : 'text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle'">
                    <span class="material-symbols-outlined text-[15px]" aria-hidden="true">format_align_left</span>
                </button>
                <button type="button" @click="applyTextProp('align', 'center')" title="Rata tengah"
                        class="w-7 h-7 rounded flex items-center justify-center transition-colors duration-state-change"
                        :class="textProps.align === 'center' ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft' : 'text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle'">
                    <span class="material-symbols-outlined text-[15px]" aria-hidden="true">format_align_center</span>
                </button>
                <button type="button" @click="applyTextProp('align', 'right')" title="Rata kanan"
                        class="w-7 h-7 rounded flex items-center justify-center transition-colors duration-state-change"
                        :class="textProps.align === 'right' ? 'bg-light-primary-soft dark:bg-dark-primary-soft text-light-on-primary-soft dark:text-dark-on-primary-soft' : 'text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle'">
                    <span class="material-symbols-outlined text-[15px]" aria-hidden="true">format_align_right</span>
                </button>

                <label class="inline-flex items-center gap-xs" title="Warna teks">
                    <span class="material-symbols-outlined text-[15px] text-light-text-muted dark:text-dark-text-muted" aria-hidden="true">format_color_text</span>
                    <input type="color" :value="textProps.fill" @input="applyTextProp('fill', $event.target.value)"
                           class="w-6 h-6 rounded border border-light-border dark:border-dark-border bg-transparent cursor-pointer">
                </label>
            </div>
        </template>

        <template x-if="selectionType && selectionType !== 'text'">
            <div class="flex items-center gap-sm">
                <label class="inline-flex items-center gap-xs" title="Warna isi / garis">
                    <span class="material-symbols-outlined text-[15px] text-light-text-muted dark:text-dark-text-muted" aria-hidden="true">format_color_fill</span>
                    <input type="color" :value="shapeProps.fill" @input="applyShapeProp('fill', $event.target.value, false)" @change="applyShapeProp('fill', shapeProps.fill)"
                           class="w-6 h-6 rounded border border-light-border dark:border-dark-border bg-transparent cursor-pointer">
                </label>
                <label class="inline-flex items-center gap-xs" title="Warna tepi">
                    <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Tepi</span>
                    <input type="color" :value="shapeProps.stroke" @input="applyShapeProp('stroke', $event.target.value, false)" @change="applyShapeProp('stroke', shapeProps.stroke)"
                           class="w-6 h-6 rounded border border-light-border dark:border-dark-border bg-transparent cursor-pointer">
                </label>
                <label class="inline-flex items-center gap-xs" title="Tebal tepi">
                    <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Tebal</span>
                    <input type="number" min="0" max="30" :value="shapeProps.strokeWidth"
                           @change="applyShapeProp('strokeWidth', Number($event.target.value) || 0)"
                           class="w-11 rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-xs py-0.5 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-calm-indigo">
                </label>
                <label class="inline-flex items-center gap-xs" title="Radius sudut">
                    <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Radius</span>
                    <input type="number" min="0" max="120" :value="shapeProps.cornerRadius"
                           @change="applyShapeProp('cornerRadius', Number($event.target.value) || 0)"
                           class="w-11 rounded border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-xs py-0.5 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-calm-indigo">
                </label>
                <label class="inline-flex items-center gap-xs" title="Opasitas">
                    <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Opasitas</span>
                    <input type="range" min="0.1" max="1" step="0.05" :value="shapeProps.opacity"
                           @input="applyShapeProp('opacity', Number($event.target.value), false)"
                           @change="applyShapeProp('opacity', shapeProps.opacity)"
                           class="w-20 accent-calm-indigo">
                </label>
            </div>
        </template>

        <div class="h-5 w-px bg-light-border dark:bg-dark-border" aria-hidden="true"></div>

        <div class="flex items-center gap-0.5">
            <button type="button" @click="arrange('front')" title="Paling depan"
                    class="w-7 h-7 rounded inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[15px]" aria-hidden="true">flip_to_front</span>
            </button>
            <button type="button" @click="arrange('forward')" title="Maju satu lapis"
                    class="w-7 h-7 rounded inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_upward</span>
            </button>
            <button type="button" @click="arrange('backward')" title="Mundur satu lapis"
                    class="w-7 h-7 rounded inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[15px]" aria-hidden="true">arrow_downward</span>
            </button>
            <button type="button" @click="arrange('back')" title="Paling belakang"
                    class="w-7 h-7 rounded inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[15px]" aria-hidden="true">flip_to_back</span>
            </button>
            <button type="button" @click="copySelected()" title="Salin (Ctrl+C)"
                    class="w-7 h-7 rounded inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[15px]" aria-hidden="true">content_copy</span>
            </button>
            <button type="button" @click="duplicateSelected()" title="Duplikat (Ctrl+D)"
                    class="w-7 h-7 rounded inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[15px]" aria-hidden="true">control_point_duplicate</span>
            </button>
            <button type="button" @click="deleteSelected()" title="Hapus (Del)"
                    class="w-7 h-7 rounded inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-status-revision dark:hover:bg-dark-status-revision hover:text-light-on-status-revision dark:hover:text-dark-on-status-revision transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[15px]" aria-hidden="true">delete</span>
            </button>
        </div>

        <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted whitespace-nowrap"
              x-text="selectedCount + ' objek · Ctrl+klik multi-pilih · Ctrl+C/V salin-tempel'"></span>
    </div>

    {{-- ===== Workspace ===== --}}
    <div class="flex-1 flex overflow-hidden">

        {{-- Panel Kiri — Filmstrip (compact) --}}
        <aside class="shrink-0 w-[150px] flex flex-col bg-light-surface dark:bg-dark-surface border-r border-light-border dark:border-dark-border">
            <div class="flex items-center justify-between px-sm py-1 border-b border-light-border dark:border-dark-border">
                <span class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">Slide</span>
                <div class="flex items-center gap-0.5">
                    <button type="button" @click="duplicateSlide()" title="Duplikat slide"
                            class="w-6 h-6 rounded inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
                        <span class="material-symbols-outlined text-[14px]" aria-hidden="true">content_copy</span>
                    </button>
                    <button type="button" @click="deleteSlide()" title="Hapus slide"
                            class="w-6 h-6 rounded inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-status-revision dark:hover:bg-dark-status-revision hover:text-light-on-status-revision dark:hover:text-dark-on-status-revision transition-colors duration-state-change">
                        <span class="material-symbols-outlined text-[14px]" aria-hidden="true">delete</span>
                    </button>
                    <button type="button" @click="addSlide()" title="Tambah slide"
                            class="w-6 h-6 rounded inline-flex items-center justify-center text-light-on-primary dark:text-dark-on-primary bg-light-primary dark:bg-dark-primary hover:opacity-90 transition-opacity duration-state-change">
                        <span class="material-symbols-outlined text-[14px]" aria-hidden="true">add</span>
                    </button>
                </div>
            </div>

            {{-- Daftar slide: metadata + thumbnail saja (TANPA konva_json) --}}
            <ol class="flex-1 overflow-y-auto p-xs flex flex-col gap-xs">
                <template x-for="(slide, index) in slides" :key="slide.id">
                    <li draggable="true"
                        :data-slide-id="'slide-' + slide.id"
                        @dragstart="dragStart(index)"
                        @dragover.prevent="dragOver(index)"
                        @drop="drop()"
                        @dragend="drop()"
                        @click="selectSlide(slide.id)"
                        class="group cursor-pointer rounded border p-1 flex items-start gap-1.5 transition-colors duration-state-change"
                        :class="slide.id === activeSlideId
                            ? 'border-calm-indigo bg-light-primary-soft dark:bg-dark-primary-soft'
                            : 'border-light-border dark:border-dark-border hover:border-calm-indigo/50'">
                        <span class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted tabular-nums leading-tight"
                              x-text="index + 1"></span>
                        <div class="flex-1 min-w-0">
                            <div class="w-full aspect-video rounded-sm bg-light-board-surface-alt dark:bg-dark-board-surface-alt overflow-hidden flex items-center justify-center">
                                <img x-show="slide.thumbnail_url" :src="slide.thumbnail_url" alt="" class="w-full h-full object-cover">
                                <span x-show="!slide.thumbnail_url" class="material-symbols-outlined text-[13px] text-light-text-muted dark:text-dark-text-muted" aria-hidden="true">crop_landscape</span>
                            </div>
                            <p class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface truncate leading-tight mt-0.5" x-text="slide.title"></p>
                            <span x-show="slide.is_task" x-cloak
                                  class="inline-flex items-center gap-0.5 font-label text-label-sm px-1 rounded-full bg-light-status-review dark:bg-dark-status-review text-light-on-status-review dark:text-dark-on-status-review leading-tight">
                                <span class="material-symbols-outlined text-[10px]" aria-hidden="true">assignment</span>
                                Tugas
                            </span>
                        </div>
                    </li>
                </template>
            </ol>
        </aside>

        {{-- Kolom Tengah — Kanvas + Catatan --}}
        <div class="flex-1 flex flex-col overflow-hidden">

            <section class="relative flex-1 flex items-center justify-center overflow-auto bg-light-board-surface-alt dark:bg-dark-board-surface-alt p-md"
                     @dragover.prevent="fileDragOver = true"
                     @dragleave.prevent="fileDragOver = false"
                     @drop.prevent="handleFileDrop($event)">
                <div x-ref="stageWrap" class="relative shadow-card rounded-lg overflow-hidden">
                    <div id="ep-konva-stage"></div>
                </div>

                {{-- Hint kanvas kosong (UX guidance) --}}
                <div x-show="canvasEmpty && selectedCount === 0" x-cloak x-transition.opacity
                     class="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div class="text-center px-lg py-md rounded-lg bg-light-surface/80 dark:bg-dark-surface/80 border border-dashed border-light-border dark:border-dark-border">
                        <span class="material-symbols-outlined text-[26px] text-light-text-muted dark:text-dark-text-muted" aria-hidden="true">gesture</span>
                        <p class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted mt-xs">
                            Klik ganda untuk menambah teks · Seret gambar atau file .pptx ke sini
                        </p>
                    </div>
                </div>

                {{-- Overlay drag-drop file --}}
                <div x-show="fileDragOver" x-cloak x-transition.opacity
                     class="absolute inset-md rounded-lg border-2 border-dashed border-calm-indigo bg-light-primary-soft/60 dark:bg-dark-primary-soft/60 flex items-center justify-center pointer-events-none z-10">
                    <div class="text-center">
                        <span class="material-symbols-outlined text-[28px] text-calm-indigo" aria-hidden="true">upload_file</span>
                        <p class="font-label text-label-md text-light-on-primary-soft dark:text-dark-on-primary-soft mt-xs">
                            Lepaskan untuk Impor PPTX / menambah gambar
                        </p>
                    </div>
                </div>

                {{-- Kontrol zoom (pojok kanan bawah) --}}
                <div class="absolute bottom-sm right-sm flex items-center gap-0.5 px-xs py-0.5 rounded-full bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-card">
                    <button type="button" @click="zoomOut()" title="Perkecil (Ctrl+-)"
                            class="w-6 h-6 rounded-full inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
                        <span class="material-symbols-outlined text-[14px]" aria-hidden="true">remove</span>
                    </button>
                    <button type="button" @click="zoomReset()" title="Sesuaikan ke layar (Ctrl+0)"
                            class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface tabular-nums px-xs" x-text="zoomPercent + '%'"></button>
                    <button type="button" @click="zoomIn()" title="Perbesar (Ctrl++)"
                            class="w-6 h-6 rounded-full inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
                        <span class="material-symbols-outlined text-[14px]" aria-hidden="true">add</span>
                    </button>
                    <div class="h-3.5 w-px bg-light-border dark:bg-dark-border" aria-hidden="true"></div>
                    <button type="button" @click="zoomReset()" title="Fit ke layar"
                            class="w-6 h-6 rounded-full inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
                        <span class="material-symbols-outlined text-[14px]" aria-hidden="true">fit_screen</span>
                    </button>
                </div>
            </section>

            {{-- Catatan Pembicara (default tertutup — hemat ruang) --}}
            <section class="shrink-0 border-t border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface">
                <button type="button" @click="notesOpen = !notesOpen"
                        class="w-full flex items-center gap-xs px-sm py-1 text-light-text-muted dark:text-dark-text-muted hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change">
                    <span class="material-symbols-outlined text-[14px]" aria-hidden="true"
                          x-text="notesOpen ? 'keyboard_arrow_down' : 'keyboard_arrow_up'"></span>
                    <span class="font-label text-label-sm">Catatan Pembicara</span>
                    <span x-show="slideNotes" class="w-1.5 h-1.5 rounded-full bg-calm-indigo" aria-hidden="true"></span>
                </button>
                <div x-show="notesOpen" x-cloak class="px-sm pb-sm">
                    <textarea x-model="slideNotes" @input="updateNotes()" rows="2"
                              placeholder="Tulis catatan untuk slide ini..."
                              class="w-full rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-sm py-1 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted focus:outline-none focus:ring-2 focus:ring-calm-indigo resize-y"></textarea>
                </div>
            </section>
        </div>

        {{-- Panel Kanan — Inspektor (compact, transisi halus) --}}
        <aside class="shrink-0 flex flex-col bg-light-surface dark:bg-dark-surface border-l border-light-border dark:border-dark-border transition-[width] duration-200"
               :class="inspectorOpen ? 'w-[240px]' : 'w-[40px]'">
            <div class="flex items-center justify-between px-sm py-1 border-b border-light-border dark:border-dark-border">
                <span x-show="inspectorOpen" class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">Inspektor</span>
                <button type="button" @click="inspectorOpen = !inspectorOpen" :title="inspectorOpen ? 'Tutup inspektor' : 'Buka inspektor'"
                        class="w-6 h-6 rounded inline-flex items-center justify-center text-light-text-muted dark:text-dark-text-muted hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
                    <span class="material-symbols-outlined text-[14px]" aria-hidden="true"
                          x-text="inspectorOpen ? 'keyboard_arrow_right' : 'keyboard_arrow_left'"></span>
                </button>
            </div>

            <div x-show="inspectorOpen" class="flex-1 overflow-y-auto p-sm flex flex-col gap-md">

                {{-- Judul slide (wajib) — sinkron ke tasks.title --}}
                <div class="flex flex-col gap-1">
                    <label for="slide-title" class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">
                        Judul Slide <span class="text-light-on-status-revision dark:text-dark-on-status-revision">*</span>
                    </label>
                    <input id="slide-title" type="text" x-model="title" @change="updateTitle()"
                           class="rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-sm py-1 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-calm-indigo">
                    <p class="font-body text-label-sm text-light-text-muted dark:text-dark-text-muted">
                        Tersinkron otomatis ke tugas terkait.
                    </p>
                </div>

                {{-- Jadikan tugas (is_task) --}}
                <div class="flex flex-col gap-sm">
                    <label class="flex items-center justify-between">
                        <span class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface">Jadikan Tugas</span>
                        <button type="button" role="switch" :aria-checked="isTask" @click="isTask = !isTask; updateAssignment()"
                                class="relative w-9 h-5 rounded-full transition-colors duration-state-change"
                                :class="isTask ? 'bg-calm-indigo' : 'bg-light-board-surface-alt dark:bg-dark-surface-subtle'">
                            <span class="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-state-change"
                                  :class="isTask ? 'translate-x-4' : 'translate-x-0'"></span>
                        </button>
                    </label>

                    <div x-show="isTask" x-cloak x-transition class="flex flex-col gap-sm rounded-md border border-light-border dark:border-dark-border p-xs">
                        <div class="flex flex-col gap-1">
                            <label for="slide-division" class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Divisi Tujuan</label>
                            <select id="slide-division" x-model.number="targetDivisionId" @change="updateAssignment()"
                                    class="rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-xs py-1 font-body text-label-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-calm-indigo">
                                <option :value="null">— Pilih divisi —</option>
                                <template x-for="division in divisionsList" :key="division.id">
                                    <option :value="division.id" x-text="division.name" :selected="division.id === targetDivisionId"></option>
                                </template>
                            </select>
                        </div>
                        <div class="flex flex-col gap-1">
                            <label for="slide-pic" class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">PIC</label>
                            <select id="slide-pic" x-model.number="assignedPicUserId" @change="updateAssignment()"
                                    class="rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-xs py-1 font-body text-label-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-calm-indigo">
                                <option :value="null">— Pilih PIC —</option>
                                <template x-for="user in usersList" :key="user.id">
                                    <option :value="user.id" x-text="user.name" :selected="user.id === assignedPicUserId"></option>
                                </template>
                            </select>
                        </div>
                        <div class="flex flex-col gap-1">
                            <label for="slide-due" class="font-label text-label-sm text-light-text-muted dark:text-dark-text-muted">Jatuh Tempo</label>
                            <input id="slide-due" type="date" x-model="dueDate" @change="updateAssignment()"
                                   class="rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-xs py-1 font-body text-label-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-calm-indigo">
                        </div>
                    </div>
                </div>

                {{-- Riwayat revisi --}}
                <div class="flex flex-col gap-sm">
                    <h3 class="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">Riwayat Revisi</h3>

                    <input type="text" x-model="revisionNote" placeholder="Catatan revisi (opsional)"
                           class="rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-sm py-1 font-body text-label-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted focus:outline-none focus:ring-2 focus:ring-calm-indigo">

                    <div class="flex flex-col gap-xs">
                        <template x-for="revision in revisions" :key="revision.id">
                            <div class="rounded-md border border-light-border dark:border-dark-border p-xs">
                                <div class="flex items-center justify-between gap-xs">
                                    <span class="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                                          x-text="'v' + revision.version_no"></span>
                                    <button x-show="revision.restorable" type="button" @click="restoreRevision(revision)"
                                            class="font-label text-label-sm text-light-primary dark:text-dark-on-primary-soft hover:underline">
                                        Pulihkan
                                    </button>
                                </div>
                                <p class="font-body text-label-sm text-light-text-muted dark:text-dark-text-muted" x-text="revision.note"></p>
                                <p class="font-body text-label-sm text-light-text-muted dark:text-dark-text-muted tabular-nums"
                                   x-text="(revision.created_by_name ?? 'Staf') + ' · ' + revision.created_at"></p>
                            </div>
                        </template>

                        <p x-show="revisions.length === 0" class="font-body text-label-sm text-light-text-muted dark:text-dark-text-muted">
                            Belum ada revisi untuk slide ini.
                        </p>
                    </div>
                </div>

            </div>
        </aside>
    </div>

    {{-- ===== Preview / Presentasi ===== --}}
    <div x-show="present.open" x-cloak x-transition.opacity
         class="fixed inset-0 z-[60] bg-black/90 flex flex-col items-center justify-center p-lg"
         @click.self="closePresent()">
        <img :src="present.image" alt="Preview slide" class="max-w-full max-h-[82vh] rounded-lg shadow-2xl">

        <div class="flex items-center gap-md mt-lg">
            <button type="button" @click="presentGo(-1)" title="Slide sebelumnya (←)"
                    class="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">chevron_left</span>
            </button>
            <span class="font-label text-label-md text-white/80 tabular-nums"
                  x-text="(slides.findIndex(s => s.id === activeSlideId) + 1) + ' / ' + slides.length"></span>
            <button type="button" @click="presentGo(1)" title="Slide berikutnya (→)"
                    class="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-colors duration-state-change">
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">chevron_right</span>
            </button>
            <div class="h-6 w-px bg-white/20" aria-hidden="true"></div>
            <button type="button" @click="closePresent()"
                    class="px-lg py-xs rounded-full bg-white text-black font-label text-label-md hover:opacity-90 transition-opacity duration-state-change">
                Tutup (Esc)
            </button>
        </div>
    </div>

    {{-- Dialog URL Gambar --}}
    <div x-show="imageDialog.open" x-cloak
         x-transition:enter="transition ease-surface-enter duration-surface-enter"
         x-transition:enter-start="opacity-0" x-transition:enter-end="opacity-100"
         class="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-lg" @click.self="imageDialog.open = false">
        <div class="w-full max-w-[420px] rounded-lg bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border shadow-2xl p-lg">
            <h3 class="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">Tambah Gambar</h3>
            <p class="font-body text-body-sm text-light-text-muted dark:text-dark-text-muted mt-xs">
                Gunakan URL gambar — base64 resolusi tinggi tidak disimpan di konva_json.
            </p>

            <div class="flex flex-wrap gap-xs mt-md">
                <template x-for="sample in sampleImages" :key="sample.url">
                    <button type="button" @click="imageDialog.url = sample.url"
                            class="font-label text-label-sm px-sm py-xs rounded-full border border-light-border dark:border-dark-border text-light-text-muted dark:text-dark-text-muted hover:border-calm-indigo hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors duration-state-change"
                            x-text="sample.label"></button>
                </template>
            </div>

            <input type="text" x-model="imageDialog.url" placeholder="https://... atau /images/..."
                   class="w-full rounded-md border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface px-md py-xs font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-text-muted dark:placeholder:text-dark-text-muted mt-md focus:outline-none focus:ring-2 focus:ring-calm-indigo">

            <div class="flex justify-end gap-sm mt-lg">
                <button type="button" @click="imageDialog.open = false"
                        class="px-md py-xs rounded-md border border-light-border dark:border-dark-border font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-board-surface-alt dark:hover:bg-dark-surface-subtle transition-colors duration-state-change">
                    Batal
                </button>
                <button type="button" @click="addImageNode()"
                        class="px-md py-xs rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-90 transition-opacity duration-state-change">
                    Tambahkan
                </button>
            </div>
        </div>
    </div>

    {{-- Toast --}}
    <div x-show="toast" x-cloak x-transition
         class="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] px-lg py-sm rounded-full bg-light-surface dark:bg-dark-board-dock border border-light-border dark:border-dark-border shadow-dock font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
         x-text="toast"></div>

</div>
@endsection
