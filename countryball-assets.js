/* =========================================================
   國家球大亂鬥｜靜態資源套件（CSS + 698 顆國家球資料 + 國旗繪圖引擎 + 經典羈絆）
   用途：託管於 GitHub Pages，供主程式以 <script src="..."> 載入。
   匯出全域物件：window.CB_ASSETS
========================================================= */
(function (global) {
'use strict';

// === 0. 自動注入完整樣式（自訂樣式 + 預編譯 Tailwind） ===
const CUSTOM_CSS = "        * {\n            box-sizing: border-box;\n            -webkit-tap-highlight-color: transparent;\n            user-select: none;\n            -webkit-user-select: none;\n        }\n\n        html, body {\n            margin: 0;\n            padding: 0;\n            width: 100%;\n            height: 100%;\n            overflow: hidden;\n            font-family: 'Noto Sans TC', 'PingFang TC', 'Microsoft JhengHei', system-ui, -apple-system, sans-serif;\n            background: #0b1220;\n            color: #f8fafc;\n            overscroll-behavior: none;\n        }\n\n        #gameCanvas {\n            position: fixed;\n            inset: 0;\n            width: 100%;\n            height: 100%;\n            display: block;\n            z-index: 1;\n            touch-action: none;\n        }\n\n        .glass {\n            background: rgba(15, 23, 42, 0.84);\n            border: 1px solid rgba(255, 255, 255, 0.14);\n            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.42);\n        }\n\n        .glass-light {\n            background: rgba(15, 23, 42, 0.68);\n            border: 1px solid rgba(255, 255, 255, 0.15);\n        }\n\n        /* 明確層級防止預覽 iframe 或平板遮蔽點擊 */\n        #hudLayer {\n            position: fixed;\n            inset: 0;\n            z-index: 20;\n            pointer-events: none;\n        }\n        #hudLayer button, #hudLayer .interactive {\n            pointer-events: auto;\n        }\n\n        #controlsLayer {\n            position: fixed;\n            inset: 0;\n            z-index: 28;\n            pointer-events: none;\n            touch-action: none;\n        }\n\n        .ctrl-item {\n            position: fixed;\n            margin: 0;\n            pointer-events: auto;\n            touch-action: none;\n            transform: translate(-50%, -50%) scale(var(--ctrl-scale, 1));\n            opacity: var(--ctrl-opacity, 0.9);\n            transition: opacity 0.12s ease;\n        }\n\n        .ctrl-item * {\n            pointer-events: none;\n        }\n\n        .ctrl-editing .ctrl-item {\n            outline: 2.5px dashed #38bdf8;\n            outline-offset: 4px;\n            box-shadow: 0 0 22px rgba(56, 189, 248, 0.55);\n            cursor: grab;\n        }\n        .ctrl-editing .ctrl-item:active {\n            cursor: grabbing;\n        }\n\n        /* 固定十字方向鍵 */\n        .dpad-shell {\n            width: 156px;\n            height: 156px;\n            border-radius: 50%;\n            background: radial-gradient(circle, rgba(30, 41, 59, 0.78) 0%, rgba(15, 23, 42, 0.88) 72%, rgba(56, 189, 248, 0.28) 100%);\n            border: 2px solid rgba(148, 163, 184, 0.42);\n            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5), inset 0 0 18px rgba(56, 189, 248, 0.15);\n            display: flex;\n            align-items: center;\n            justify-content: center;\n        }\n\n        .dpad-arm {\n            position: absolute;\n            display: flex;\n            align-items: center;\n            justify-content: center;\n            border-radius: 12px;\n            background: rgba(51, 65, 85, 0.72);\n            border: 1px solid rgba(255, 255, 255, 0.2);\n            color: #cbd5e1;\n            font-size: 20px;\n            font-weight: 900;\n            transition: background 0.08s ease, transform 0.08s ease, color 0.08s ease;\n        }\n        .dpad-arm.active {\n            background: linear-gradient(135deg, #38bdf8, #2563eb);\n            color: #fff;\n            border-color: #bae6fd;\n            box-shadow: 0 0 16px rgba(56, 189, 248, 0.85);\n        }\n        .dpad-up { top: 8px; left: 50%; transform: translateX(-50%); width: 48px; height: 48px; }\n        .dpad-down { bottom: 8px; left: 50%; transform: translateX(-50%); width: 48px; height: 48px; }\n        .dpad-left { left: 8px; top: 50%; transform: translateY(-50%); width: 48px; height: 48px; }\n        .dpad-right { right: 8px; top: 50%; transform: translateY(-50%); width: 48px; height: 48px; }\n        .dpad-center {\n            width: 34px;\n            height: 34px;\n            border-radius: 50%;\n            background: rgba(15, 23, 42, 0.85);\n            border: 1.5px solid rgba(148, 163, 184, 0.45);\n        }\n\n        /* 圓形技能按鍵：嚴格保留 .ctrl-item 的 fixed 定位，不設定 position: relative */\n        .skill-btn {\n            border-radius: 50%;\n            display: flex;\n            flex-direction: column;\n            align-items: center;\n            justify-content: center;\n            padding: 0;\n            overflow: hidden;\n            box-shadow: 0 8px 22px rgba(0, 0, 0, 0.5);\n            border: 2.5px solid rgba(255, 255, 255, 0.5);\n            color: #fff;\n            font-weight: 900;\n            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.65);\n        }\n        .skill-btn.holding {\n            filter: brightness(1.18);\n            border-color: #fde047;\n            box-shadow: 0 0 20px rgba(250, 204, 21, 0.8);\n        }\n        .skill-cd-overlay {\n            position: absolute;\n            inset: 0;\n            background: rgba(2, 6, 23, 0.72);\n            display: flex;\n            align-items: center;\n            justify-content: center;\n            font-size: 18px;\n            font-weight: 900;\n            color: #f8fafc;\n        }\n        .skill-cd-overlay.hidden {\n            display: none;\n        }\n        .combo-bar-track {\n            width: 148px;\n            height: 6px;\n            border-radius: 999px;\n            background: rgba(15, 23, 42, 0.72);\n            border: 1px solid rgba(255, 255, 255, 0.22);\n            overflow: hidden;\n        }\n        .combo-bar-fill {\n            height: 100%;\n            width: 100%;\n            background: linear-gradient(90deg, #f59e0b, #ef4444);\n            transition: width 0.08s linear;\n        }\n        .ach-card {\n            background: rgba(15, 23, 42, 0.78);\n            border: 1px solid rgba(255, 255, 255, 0.12);\n        }\n        .ach-card.unlocked {\n            background: linear-gradient(135deg, rgba(250, 204, 21, 0.16), rgba(14, 165, 233, 0.14));\n            border-color: rgba(250, 204, 21, 0.55);\n        }\n        .btn-q {\n            width: 74px;\n            height: 74px;\n            background: radial-gradient(circle at 30% 30%, #818cf8, #4f46e5 65%, #312e81);\n        }\n        .btn-e {\n            width: 74px;\n            height: 74px;\n            background: radial-gradient(circle at 30% 30%, #fbbf24, #d97706 65%, #78350f);\n        }\n        .btn-dash {\n            width: 84px;\n            height: 84px;\n            background: radial-gradient(circle at 30% 30%, #34d399, #059669 65%, #064e3b);\n        }\n\n        /* 選單滾動條與平板流暢捲動 */\n        .scroll-touch {\n            overflow-y: auto;\n            -webkit-overflow-scrolling: touch;\n            touch-action: pan-y;\n        }\n        .scroll-touch::-webkit-scrollbar { width: 6px; height: 6px; }\n        .scroll-touch::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.45); border-radius: 999px; }\n\n        .chip-scroll {\n            overflow-x: auto;\n            -webkit-overflow-scrolling: touch;\n            touch-action: pan-x;\n            scrollbar-width: none;\n        }\n        .chip-scroll::-webkit-scrollbar { display: none; }\n\n        .entity-card {\n            transition: transform 0.12s ease, border-color 0.12s ease, background 0.12s ease;\n        }\n        .entity-card.selected {\n            border-color: #38bdf8 !important;\n            background: rgba(14, 165, 233, 0.22) !important;\n            box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.5);\n        }\n\n        .map-card.selected, .diff-card.selected {\n            border-color: #facc15 !important;\n            background: rgba(250, 204, 21, 0.18) !important;\n            box-shadow: 0 0 0 2px rgba(250, 204, 21, 0.45);\n        }\n\n        #menuScreen {\n            position: fixed;\n            inset: 0;\n            z-index: 40;\n            background: radial-gradient(circle at 20% 10%, #1e3a8a 0%, #0f172a 48%, #020617 100%);\n        }\n\n        #editBanner {\n            position: fixed;\n            top: 12px;\n            left: 50%;\n            transform: translateX(-50%);\n            z-index: 36;\n            pointer-events: auto;\n        }\n\n        #pauseModal, #gameOverScreen {\n            position: fixed;\n            inset: 0;\n            z-index: 46;\n            background: rgba(2, 6, 23, 0.68);\n        }\n\n        #settingsModal {\n            position: fixed;\n            inset: 0;\n            z-index: 52;\n            background: rgba(2, 6, 23, 0.72);\n        }\n\n        #achModal {\n            position: fixed;\n            inset: 0;\n            z-index: 54;\n            background: rgba(2, 6, 23, 0.76);\n        }\n\n        .btn-primary {\n            background: linear-gradient(135deg, #2563eb, #06b6d4);\n            box-shadow: 0 6px 20px rgba(6, 182, 212, 0.4);\n            transition: transform 0.1s ease, filter 0.15s ease;\n        }\n        .btn-primary:active { transform: scale(0.97); }\n\n        /* 允許輸入框與下拉選單在 iPad / 行動裝置上正常點擊與輸入 */\n        input, select, textarea {\n            user-select: text;\n            -webkit-user-select: text;\n        }\n";
const TAILWIND_CSS = "*,:after,:before{--tw-border-spacing-x:0;--tw-border-spacing-y:0;--tw-translate-x:0;--tw-translate-y:0;--tw-rotate:0;--tw-skew-x:0;--tw-skew-y:0;--tw-scale-x:1;--tw-scale-y:1;--tw-pan-x: ;--tw-pan-y: ;--tw-pinch-zoom: ;--tw-scroll-snap-strictness:proximity;--tw-gradient-from-position: ;--tw-gradient-via-position: ;--tw-gradient-to-position: ;--tw-ordinal: ;--tw-slashed-zero: ;--tw-numeric-figure: ;--tw-numeric-spacing: ;--tw-numeric-fraction: ;--tw-ring-inset: ;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-color:rgba(59,130,246,.5);--tw-ring-offset-shadow:0 0 #0000;--tw-ring-shadow:0 0 #0000;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;--tw-blur: ;--tw-brightness: ;--tw-contrast: ;--tw-grayscale: ;--tw-hue-rotate: ;--tw-invert: ;--tw-saturate: ;--tw-sepia: ;--tw-drop-shadow: ;--tw-backdrop-blur: ;--tw-backdrop-brightness: ;--tw-backdrop-contrast: ;--tw-backdrop-grayscale: ;--tw-backdrop-hue-rotate: ;--tw-backdrop-invert: ;--tw-backdrop-opacity: ;--tw-backdrop-saturate: ;--tw-backdrop-sepia: ;--tw-contain-size: ;--tw-contain-layout: ;--tw-contain-paint: ;--tw-contain-style: }::backdrop{--tw-border-spacing-x:0;--tw-border-spacing-y:0;--tw-translate-x:0;--tw-translate-y:0;--tw-rotate:0;--tw-skew-x:0;--tw-skew-y:0;--tw-scale-x:1;--tw-scale-y:1;--tw-pan-x: ;--tw-pan-y: ;--tw-pinch-zoom: ;--tw-scroll-snap-strictness:proximity;--tw-gradient-from-position: ;--tw-gradient-via-position: ;--tw-gradient-to-position: ;--tw-ordinal: ;--tw-slashed-zero: ;--tw-numeric-figure: ;--tw-numeric-spacing: ;--tw-numeric-fraction: ;--tw-ring-inset: ;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-color:rgba(59,130,246,.5);--tw-ring-offset-shadow:0 0 #0000;--tw-ring-shadow:0 0 #0000;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;--tw-blur: ;--tw-brightness: ;--tw-contrast: ;--tw-grayscale: ;--tw-hue-rotate: ;--tw-invert: ;--tw-saturate: ;--tw-sepia: ;--tw-drop-shadow: ;--tw-backdrop-blur: ;--tw-backdrop-brightness: ;--tw-backdrop-contrast: ;--tw-backdrop-grayscale: ;--tw-backdrop-hue-rotate: ;--tw-backdrop-invert: ;--tw-backdrop-opacity: ;--tw-backdrop-saturate: ;--tw-backdrop-sepia: ;--tw-contain-size: ;--tw-contain-layout: ;--tw-contain-paint: ;--tw-contain-style: }/*! tailwindcss v3.4.17 | MIT License | https://tailwindcss.com*/*,:after,:before{box-sizing:border-box;border:0 solid #e5e7eb}:after,:before{--tw-content:\"\"}:host,html{line-height:1.5;-webkit-text-size-adjust:100%;-moz-tab-size:4;-o-tab-size:4;tab-size:4;font-family:ui-sans-serif,system-ui,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol,Noto Color Emoji;font-feature-settings:normal;font-variation-settings:normal;-webkit-tap-highlight-color:transparent}body{margin:0;line-height:inherit}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,pre,samp{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,Liberation Mono,Courier New,monospace;font-feature-settings:normal;font-variation-settings:normal;font-size:1em}small{font-size:80%}sub,sup{font-size:75%;line-height:0;position:relative;vertical-align:baseline}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}button,input,optgroup,select,textarea{font-family:inherit;font-feature-settings:inherit;font-variation-settings:inherit;font-size:100%;font-weight:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;margin:0;padding:0}button,select{text-transform:none}button,input:where([type=button]),input:where([type=reset]),input:where([type=submit]){-webkit-appearance:button;background-color:transparent;background-image:none}:-moz-focusring{outline:auto}:-moz-ui-invalid{box-shadow:none}progress{vertical-align:baseline}::-webkit-inner-spin-button,::-webkit-outer-spin-button{height:auto}[type=search]{-webkit-appearance:textfield;outline-offset:-2px}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-file-upload-button{-webkit-appearance:button;font:inherit}summary{display:list-item}blockquote,dd,dl,figure,h1,h2,h3,h4,h5,h6,hr,p,pre{margin:0}fieldset{margin:0}fieldset,legend{padding:0}menu,ol,ul{list-style:none;margin:0;padding:0}dialog{padding:0}textarea{resize:vertical}input::-moz-placeholder,textarea::-moz-placeholder{opacity:1;color:#9ca3af}input::placeholder,textarea::placeholder{opacity:1;color:#9ca3af}[role=button],button{cursor:pointer}:disabled{cursor:default}audio,canvas,embed,iframe,img,object,svg,video{display:block;vertical-align:middle}img,video{max-width:100%;height:auto}[hidden]:where(:not([hidden=until-found])){display:none}.fixed{position:fixed}.absolute{position:absolute}.relative{position:relative}.left-1\\/2{left:50%}.left-2\\.5{left:.625rem}.right-0\\.5{right:.125rem}.right-1\\.5{right:.375rem}.right-2\\.5{right:.625rem}.top-0\\.5{top:.125rem}.top-1\\/2{top:50%}.top-2\\.5{top:.625rem}.col-span-2{grid-column:span 2/span 2}.mx-auto{margin-left:auto;margin-right:auto}.mb-1\\.5{margin-bottom:.375rem}.mt-0\\.5{margin-top:.125rem}.mt-1{margin-top:.25rem}.block{display:block}.flex{display:flex}.grid{display:grid}.hidden{display:none}.h-11{height:2.75rem}.h-12{height:3rem}.h-7{height:1.75rem}.max-h-\\[160px\\]{max-height:160px}.max-h-\\[210px\\]{max-height:210px}.max-h-\\[320px\\]{max-height:320px}.max-h-\\[86vh\\]{max-height:86vh}.max-h-\\[88vh\\]{max-height:88vh}.min-h-0{min-height:0}.min-h-\\[190px\\]{min-height:190px}.min-h-\\[300px\\]{min-height:300px}.w-11{width:2.75rem}.w-40{width:10rem}.w-full{width:100%}.w-px{width:1px}.min-w-0{min-width:0}.max-w-6xl{max-width:72rem}.max-w-\\[195px\\]{max-width:195px}.max-w-\\[46vw\\]{max-width:46vw}.max-w-\\[60px\\]{max-width:60px}.max-w-lg{max-width:32rem}.max-w-md{max-width:28rem}.max-w-sm{max-width:24rem}.max-w-xs{max-width:20rem}.flex-1{flex:1 1 0%}.shrink{flex-shrink:1}.shrink-0{flex-shrink:0}.grow{flex-grow:1}.-translate-x-1\\/2{--tw-translate-x:-50%}.-translate-x-1\\/2,.-translate-y-1\\/2{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.-translate-y-1\\/2{--tw-translate-y:-50%}.transform{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}.cursor-pointer{cursor:pointer}.resize{resize:both}.grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}.grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.flex-col{flex-direction:column}.flex-wrap{flex-wrap:wrap}.content-start{align-content:flex-start}.items-end{align-items:flex-end}.items-center{align-items:center}.justify-end{justify-content:flex-end}.justify-center{justify-content:center}.justify-between{justify-content:space-between}.gap-0\\.5{gap:.125rem}.gap-1{gap:.25rem}.gap-1\\.5{gap:.375rem}.gap-2{gap:.5rem}.gap-2\\.5{gap:.625rem}.gap-3{gap:.75rem}.space-y-0\\.5>:not([hidden])~:not([hidden]){--tw-space-y-reverse:0;margin-top:calc(.125rem*(1 - var(--tw-space-y-reverse)));margin-bottom:calc(.125rem*var(--tw-space-y-reverse))}.self-center{align-self:center}.truncate{overflow:hidden;text-overflow:ellipsis}.truncate,.whitespace-nowrap{white-space:nowrap}.rounded{border-radius:.25rem}.rounded-2xl{border-radius:1rem}.rounded-3xl{border-radius:1.5rem}.rounded-full{border-radius:9999px}.rounded-lg{border-radius:.5rem}.rounded-md{border-radius:.375rem}.rounded-xl{border-radius:.75rem}.border{border-width:1px}.border-b{border-bottom-width:1px}.border-t{border-top-width:1px}.border-amber-400\\/30{border-color:rgba(251,191,36,.3)}.border-amber-400\\/40{border-color:rgba(251,191,36,.4)}.border-indigo-400\\/30{border-color:rgba(129,140,248,.3)}.border-indigo-400\\/40{border-color:rgba(129,140,248,.4)}.border-pink-400\\/25{border-color:rgba(244,114,182,.25)}.border-pink-400\\/30{border-color:rgba(244,114,182,.3)}.border-pink-400\\/40{border-color:rgba(244,114,182,.4)}.border-sky-300{--tw-border-opacity:1;border-color:rgb(125 211 252/var(--tw-border-opacity,1))}.border-sky-400\\/40{border-color:rgba(56,189,248,.4)}.border-sky-400\\/60{border-color:rgba(56,189,248,.6)}.border-white\\/10{border-color:hsla(0,0%,100%,.1)}.border-white\\/15{border-color:hsla(0,0%,100%,.15)}.border-white\\/20{border-color:hsla(0,0%,100%,.2)}.border-white\\/25{border-color:hsla(0,0%,100%,.25)}.bg-amber-300{--tw-bg-opacity:1;background-color:rgb(252 211 77/var(--tw-bg-opacity,1))}.bg-amber-400{--tw-bg-opacity:1;background-color:rgb(251 191 36/var(--tw-bg-opacity,1))}.bg-amber-500{--tw-bg-opacity:1;background-color:rgb(245 158 11/var(--tw-bg-opacity,1))}.bg-amber-500\\/20{background-color:rgba(245,158,11,.2)}.bg-amber-500\\/90{background-color:rgba(245,158,11,.9)}.bg-amber-600\\/80{background-color:rgba(217,119,6,.8)}.bg-amber-950\\/55{background-color:rgba(69,26,3,.55)}.bg-amber-950\\/80{background-color:rgba(69,26,3,.8)}.bg-emerald-400{--tw-bg-opacity:1;background-color:rgb(52 211 153/var(--tw-bg-opacity,1))}.bg-emerald-700{--tw-bg-opacity:1;background-color:rgb(4 120 87/var(--tw-bg-opacity,1))}.bg-fuchsia-500\\/80{background-color:rgba(217,70,239,.8)}.bg-indigo-600\\/80{background-color:rgba(79,70,229,.8)}.bg-indigo-950\\/60{background-color:rgba(30,27,75,.6)}.bg-orange-400{--tw-bg-opacity:1;background-color:rgb(251 146 60/var(--tw-bg-opacity,1))}.bg-pink-300{--tw-bg-opacity:1;background-color:rgb(249 168 212/var(--tw-bg-opacity,1))}.bg-pink-950\\/35{background-color:rgba(80,7,36,.35)}.bg-pink-950\\/50{background-color:rgba(80,7,36,.5)}.bg-purple-400{--tw-bg-opacity:1;background-color:rgb(192 132 252/var(--tw-bg-opacity,1))}.bg-purple-500\\/80{background-color:rgba(168,85,247,.8)}.bg-rose-400{--tw-bg-opacity:1;background-color:rgb(251 113 133/var(--tw-bg-opacity,1))}.bg-rose-500{--tw-bg-opacity:1;background-color:rgb(244 63 94/var(--tw-bg-opacity,1))}.bg-rose-600\\/80{background-color:rgba(225,29,72,.8)}.bg-rose-700\\/80{background-color:rgba(190,18,60,.8)}.bg-sky-300{--tw-bg-opacity:1;background-color:rgb(125 211 252/var(--tw-bg-opacity,1))}.bg-sky-400{--tw-bg-opacity:1;background-color:rgb(56 189 248/var(--tw-bg-opacity,1))}.bg-sky-500{--tw-bg-opacity:1;background-color:rgb(14 165 233/var(--tw-bg-opacity,1))}.bg-sky-500\\/80{background-color:rgba(14,165,233,.8)}.bg-sky-600\\/90{background-color:rgba(2,132,199,.9)}.bg-slate-700{--tw-bg-opacity:1;background-color:rgb(51 65 85/var(--tw-bg-opacity,1))}.bg-slate-800{--tw-bg-opacity:1;background-color:rgb(30 41 59/var(--tw-bg-opacity,1))}.bg-slate-800\\/90{background-color:rgba(30,41,59,.9)}.bg-slate-900{--tw-bg-opacity:1;background-color:rgb(15 23 42/var(--tw-bg-opacity,1))}.bg-slate-900\\/60{background-color:rgba(15,23,42,.6)}.bg-slate-900\\/65{background-color:rgba(15,23,42,.65)}.bg-slate-900\\/75{background-color:rgba(15,23,42,.75)}.bg-slate-900\\/90{background-color:rgba(15,23,42,.9)}.bg-slate-950\\/65{background-color:rgba(2,6,23,.65)}.bg-slate-950\\/75{background-color:rgba(2,6,23,.75)}.bg-white\\/15{background-color:hsla(0,0%,100%,.15)}.bg-yellow-300{--tw-bg-opacity:1;background-color:rgb(253 224 71/var(--tw-bg-opacity,1))}.bg-gradient-to-r{background-image:linear-gradient(to right,var(--tw-gradient-stops))}.from-sky-300{--tw-gradient-from:#7dd3fc var(--tw-gradient-from-position);--tw-gradient-to:rgba(125,211,252,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}.via-white{--tw-gradient-to:hsla(0,0%,100%,0) var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),#fff var(--tw-gradient-via-position),var(--tw-gradient-to)}.to-amber-300{--tw-gradient-to:#fcd34d var(--tw-gradient-to-position)}.bg-clip-text{-webkit-background-clip:text;background-clip:text}.p-1{padding:.25rem}.p-1\\.5{padding:.375rem}.p-2{padding:.5rem}.p-2\\.5{padding:.625rem}.p-3{padding:.75rem}.p-4{padding:1rem}.p-6{padding:1.5rem}.px-1{padding-left:.25rem;padding-right:.25rem}.px-1\\.5{padding-left:.375rem;padding-right:.375rem}.px-2{padding-left:.5rem;padding-right:.5rem}.px-2\\.5{padding-left:.625rem;padding-right:.625rem}.px-3{padding-left:.75rem;padding-right:.75rem}.px-3\\.5{padding-left:.875rem;padding-right:.875rem}.px-4{padding-left:1rem;padding-right:1rem}.py-0\\.5{padding-top:.125rem;padding-bottom:.125rem}.py-1{padding-top:.25rem;padding-bottom:.25rem}.py-1\\.5{padding-top:.375rem;padding-bottom:.375rem}.py-2{padding-top:.5rem;padding-bottom:.5rem}.py-2\\.5{padding-top:.625rem;padding-bottom:.625rem}.py-3{padding-top:.75rem;padding-bottom:.75rem}.pb-0\\.5{padding-bottom:.125rem}.pb-2{padding-bottom:.5rem}.pl-2\\.5{padding-left:.625rem}.pr-0\\.5{padding-right:.125rem}.pr-1{padding-right:.25rem}.pr-7{padding-right:1.75rem}.pt-1{padding-top:.25rem}.pt-1\\.5{padding-top:.375rem}.text-left{text-align:left}.text-center{text-align:center}.text-2xl{font-size:1.5rem;line-height:2rem}.text-4xl{font-size:2.25rem;line-height:2.5rem}.text-5xl{font-size:3rem;line-height:1}.text-\\[10px\\]{font-size:10px}.text-\\[11px\\]{font-size:11px}.text-\\[9px\\]{font-size:9px}.text-base{font-size:1rem;line-height:1.5rem}.text-lg{font-size:1.125rem;line-height:1.75rem}.text-sm{font-size:.875rem;line-height:1.25rem}.text-xl{font-size:1.25rem;line-height:1.75rem}.text-xs{font-size:.75rem;line-height:1rem}.font-black{font-weight:900}.font-bold{font-weight:700}.leading-none{line-height:1}.leading-snug{line-height:1.375}.leading-tight{line-height:1.25}.tracking-tight{letter-spacing:-.025em}.tracking-wider{letter-spacing:.05em}.text-amber-100{--tw-text-opacity:1;color:rgb(254 243 199/var(--tw-text-opacity,1))}.text-amber-200{--tw-text-opacity:1;color:rgb(253 230 138/var(--tw-text-opacity,1))}.text-amber-300{--tw-text-opacity:1;color:rgb(252 211 77/var(--tw-text-opacity,1))}.text-amber-400{--tw-text-opacity:1;color:rgb(251 191 36/var(--tw-text-opacity,1))}.text-blue-300{--tw-text-opacity:1;color:rgb(147 197 253/var(--tw-text-opacity,1))}.text-emerald-200{--tw-text-opacity:1;color:rgb(167 243 208/var(--tw-text-opacity,1))}.text-emerald-300{--tw-text-opacity:1;color:rgb(110 231 183/var(--tw-text-opacity,1))}.text-fuchsia-300{--tw-text-opacity:1;color:rgb(240 171 252/var(--tw-text-opacity,1))}.text-indigo-200{--tw-text-opacity:1;color:rgb(199 210 254/var(--tw-text-opacity,1))}.text-indigo-300{--tw-text-opacity:1;color:rgb(165 180 252/var(--tw-text-opacity,1))}.text-lime-300{--tw-text-opacity:1;color:rgb(190 242 100/var(--tw-text-opacity,1))}.text-orange-300{--tw-text-opacity:1;color:rgb(253 186 116/var(--tw-text-opacity,1))}.text-orange-400{--tw-text-opacity:1;color:rgb(251 146 60/var(--tw-text-opacity,1))}.text-orange-500{--tw-text-opacity:1;color:rgb(249 115 22/var(--tw-text-opacity,1))}.text-pink-200{--tw-text-opacity:1;color:rgb(251 207 232/var(--tw-text-opacity,1))}.text-pink-300{--tw-text-opacity:1;color:rgb(249 168 212/var(--tw-text-opacity,1))}.text-pink-400{--tw-text-opacity:1;color:rgb(244 114 182/var(--tw-text-opacity,1))}.text-purple-300{--tw-text-opacity:1;color:rgb(216 180 254/var(--tw-text-opacity,1))}.text-red-400{--tw-text-opacity:1;color:rgb(248 113 113/var(--tw-text-opacity,1))}.text-red-500{--tw-text-opacity:1;color:rgb(239 68 68/var(--tw-text-opacity,1))}.text-rose-300{--tw-text-opacity:1;color:rgb(253 164 175/var(--tw-text-opacity,1))}.text-rose-400{--tw-text-opacity:1;color:rgb(251 113 133/var(--tw-text-opacity,1))}.text-sky-200{--tw-text-opacity:1;color:rgb(186 230 253/var(--tw-text-opacity,1))}.text-sky-300{--tw-text-opacity:1;color:rgb(125 211 252/var(--tw-text-opacity,1))}.text-slate-100{--tw-text-opacity:1;color:rgb(241 245 249/var(--tw-text-opacity,1))}.text-slate-200{--tw-text-opacity:1;color:rgb(226 232 240/var(--tw-text-opacity,1))}.text-slate-300{--tw-text-opacity:1;color:rgb(203 213 225/var(--tw-text-opacity,1))}.text-slate-400{--tw-text-opacity:1;color:rgb(148 163 184/var(--tw-text-opacity,1))}.text-slate-950{--tw-text-opacity:1;color:rgb(2 6 23/var(--tw-text-opacity,1))}.text-transparent{color:transparent}.text-violet-300{--tw-text-opacity:1;color:rgb(196 181 253/var(--tw-text-opacity,1))}.text-white{--tw-text-opacity:1;color:rgb(255 255 255/var(--tw-text-opacity,1))}.text-yellow-300{--tw-text-opacity:1;color:rgb(253 224 71/var(--tw-text-opacity,1))}.accent-amber-400{accent-color:#fbbf24}.accent-cyan-400{accent-color:#22d3ee}.accent-emerald-400{accent-color:#34d399}.accent-indigo-400{accent-color:#818cf8}.accent-orange-400{accent-color:#fb923c}.accent-pink-400{accent-color:#f472b6}.accent-purple-400{accent-color:#c084fc}.accent-rose-400{accent-color:#fb7185}.accent-sky-400{accent-color:#38bdf8}.accent-yellow-400{accent-color:#facc15}.opacity-60{opacity:.6}.shadow-lg{--tw-shadow:0 10px 15px -3px rgba(0,0,0,.1),0 4px 6px -4px rgba(0,0,0,.1);--tw-shadow-colored:0 10px 15px -3px var(--tw-shadow-color),0 4px 6px -4px var(--tw-shadow-color);box-shadow:var(--tw-ring-offset-shadow,0 0 #0000),var(--tw-ring-shadow,0 0 #0000),var(--tw-shadow)}.outline{outline-style:solid}.ring{--tw-ring-offset-shadow:var(--tw-ring-inset) 0 0 0 var(--tw-ring-offset-width) var(--tw-ring-offset-color);--tw-ring-shadow:var(--tw-ring-inset) 0 0 0 calc(3px + var(--tw-ring-offset-width)) var(--tw-ring-color);box-shadow:var(--tw-ring-offset-shadow),var(--tw-ring-shadow),var(--tw-shadow,0 0 #0000)}.blur{--tw-blur:blur(8px)}.blur,.drop-shadow{filter:var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow)}.drop-shadow{--tw-drop-shadow:drop-shadow(0 1px 2px rgba(0,0,0,.1)) drop-shadow(0 1px 1px rgba(0,0,0,.06))}.grayscale{--tw-grayscale:grayscale(100%)}.filter,.grayscale{filter:var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow)}.transition{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,-webkit-backdrop-filter;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,backdrop-filter;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,backdrop-filter,-webkit-backdrop-filter;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}.hover\\:bg-indigo-500:hover{--tw-bg-opacity:1;background-color:rgb(99 102 241/var(--tw-bg-opacity,1))}.hover\\:text-white:hover{--tw-text-opacity:1;color:rgb(255 255 255/var(--tw-text-opacity,1))}.focus\\:border-sky-400:focus{--tw-border-opacity:1;border-color:rgb(56 189 248/var(--tw-border-opacity,1))}.focus\\:outline-none:focus{outline:2px solid transparent;outline-offset:2px}@media (min-width:640px){.sm\\:block{display:block}.sm\\:w-56{width:14rem}.sm\\:max-w-\\[230px\\]{max-width:230px}.sm\\:flex-initial{flex:0 1 auto}.sm\\:grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.sm\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.sm\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}.sm\\:grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}.sm\\:grid-cols-6{grid-template-columns:repeat(6,minmax(0,1fr))}.sm\\:p-4{padding:1rem}.sm\\:p-5{padding:1.25rem}.sm\\:py-3\\.5{padding-top:.875rem;padding-bottom:.875rem}.sm\\:text-2xl{font-size:1.5rem;line-height:2rem}.sm\\:text-3xl{font-size:1.875rem;line-height:2.25rem}.sm\\:text-\\[11px\\]{font-size:11px}.sm\\:text-base{font-size:1rem;line-height:1.5rem}.sm\\:text-lg{font-size:1.125rem;line-height:1.75rem}.sm\\:text-sm{font-size:.875rem;line-height:1.25rem}.sm\\:text-xl{font-size:1.25rem;line-height:1.75rem}}@media (min-width:768px){.md\\:grid-cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}}@media (min-width:1024px){.lg\\:col-span-5{grid-column:span 5/span 5}.lg\\:col-span-7{grid-column:span 7/span 7}.lg\\:h-full{height:100%}.lg\\:max-h-\\[250px\\]{max-height:250px}.lg\\:max-h-none{max-height:none}.lg\\:min-h-0{min-height:0}.lg\\:flex-1{flex:1 1 0%}.lg\\:grid-cols-12{grid-template-columns:repeat(12,minmax(0,1fr))}.lg\\:grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}.lg\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}}";

function injectStyles() {
    if (typeof document === 'undefined' || !document.head) return;
    if (!document.getElementById('cb-assets-custom-style')) {
        const s1 = document.createElement('style');
        s1.id = 'cb-assets-custom-style';
        s1.textContent = CUSTOM_CSS;
        document.head.appendChild(s1);
    }
    if (!document.getElementById('tailwind-compiled')) {
        const s2 = document.createElement('style');
        s2.id = 'tailwind-compiled';
        s2.textContent = TAILWIND_CSS;
        document.head.appendChild(s2);
    }
}
injectStyles();

// === 1. 資源套件內部相依工具函式 ===
function normStr(s) { return (s || '').toLowerCase().replace(/臺/g, '台').trim(); }
function drawRoundedRect(c, x, y, w, h, r) {
    if (typeof c.roundRect === 'function') {
        c.beginPath();
        c.roundRect(x, y, w, h, r);
        return;
    }
    const rr = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.lineTo(x + w - rr, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rr);
    c.lineTo(x + w, y + h - rr);
    c.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    c.lineTo(x + rr, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rr);
    c.lineTo(x, y + rr);
    c.quadraticCurveTo(x, y, x + rr, y);
    c.closePath();
}

/* =========================================================
   2. Q 專屬技能與 E 傳統物品預設庫
========================================================= */
const Q_ORDER = ['teleport', 'shrink', 'resize'];
const Q_SKILLS = {
    teleport: { id: 'teleport', icon: '🌀', name: '空間瞬移', desc: '穿牆瞬移並獲短暫護盾', cd: 4.8 },
    shrink:   { id: 'shrink',   icon: '🔬', name: '縮小射線', desc: '縮小周圍對手40%並掉球', cd: 5.5 },
    resize:   { id: 'resize',   icon: '🎲', name: '體型亂變', desc: '隨機縮小或變大周圍對手', cd: 5.2 }
};

const DEFAULT_ITEMS = [
    { icon: '⚔️', name: '榮譽之刃', desc: '直線飛出擊退對手', kind: 'proj',   color: '#94a3b8' },
    { icon: '🛡️', name: '皇家護盾', desc: '短暫無敵並加速衝鋒', kind: 'buff',   color: '#38bdf8' },
    { icon: '🔥', name: '火焰飛彈', desc: '三連發擊退敵人',   kind: 'triple', color: '#fb923c' },
    { icon: '🪃', name: '旋風迴力', desc: '折返掃擊沿途敵人', kind: 'boom',   color: '#facc15' },
    { icon: '🪤', name: '黏膠陷阱', desc: '置放減速領域',     kind: 'trap',   color: '#a855f7' },
    { icon: '🌶️', name: '烈辣香料', desc: '三連發辛辣彈幕',   kind: 'triple', color: '#ef4444' },
    { icon: '☕', name: '濃醇咖啡', desc: '護盾加速提神',     kind: 'buff',   color: '#b45309' },
    { icon: '🎵', name: '民族鼓樂', desc: '音浪陷阱減速敵人', kind: 'trap',   color: '#ec4899' }
];

function mkItem(icon, name, kind = 'proj', color = '#fbbf24', desc = '') {
    const defaultDesc = kind === 'triple' ? '三連發擊退敵人' :
        (kind === 'boom' ? '折返掃擊沿途敵人' :
        (kind === 'trap' ? '置放減速領域' :
        (kind === 'buff' ? '短暫護盾與加速' : '直線投擲擊退掉球')));
    return { icon, name, kind, color, desc: desc || defaultDesc };
}

/* =========================================================
   3. 全陣容資料庫（698 顆：含 201 主權國 + 12 歷史帝國 + 45 海外領土 + 台/日/韓/美/加/墨/巴/阿/德/奧/瑞/西/澳/馬/中/俄/印）
========================================================= */
const ENTITIES = [];
const ENTITY_MAP = new Map();
function addEnt(id, name, en, cat, q, e, flagData = null, extra = '') {
    const qKey = Q_SKILLS[q] ? q : Q_ORDER[ENTITIES.length % 3];
    const item = e || DEFAULT_ITEMS[ENTITIES.length % DEFAULT_ITEMS.length];
    const aliases = normStr(`${id} ${name} ${en} ${extra} ${item.name}`);
    const entry = { id, name, en, cat, q: qKey, e: item, flagData, aliases };
    const idx = ENTITIES.findIndex(x => x.id === id);
    if (idx >= 0) ENTITIES[idx] = entry;
    else ENTITIES.push(entry);
    ENTITY_MAP.set(id, entry);
    return entry;
}

// --- 3A. 主權國家（201 顆：含 193 UN + 梵蒂岡、巴勒斯坦、台灣、科索沃 + 英國四構成國） ---
// 亞洲（48）
addEnt('TW', '台灣', 'Taiwan', 'country', 'teleport', mkItem('🧋', '珍珠奶茶', 'triple', '#f59e0b'), null, '臺灣 中華民國 taipei');
addEnt('JP', '日本', 'Japan', 'country', 'teleport', mkItem('🪭', '手裡劍', 'boom', '#ef4444'), null, 'japan nippon');
addEnt('KR', '韓國', 'South Korea', 'country', 'shrink', mkItem('🔥', '泡菜炸彈', 'triple', '#dc2626'), null, 'korea seoul');
addEnt('KP', '北韓', 'North Korea', 'country', 'resize', mkItem('🚀', '冷麵飛彈', 'proj', '#ef4444'), null, 'dprk pyongyang');
addEnt('CN', '中國', 'China', 'country', 'shrink', mkItem('🥟', '爆汁小籠包', 'triple', '#f97316'), null, 'china prc beijing');
addEnt('MN', '蒙古', 'Mongolia', 'country', 'teleport', mkItem('🏹', '草原神箭', 'triple', '#facc15'), null, 'mongol');
addEnt('SG', '新加坡', 'Singapore', 'country', 'teleport', mkItem('🦁', '魚尾獅水柱', 'proj', '#38bdf8'), null, 'sg lion');
addEnt('MY', '馬來西亞', 'Malaysia', 'country', 'shrink', mkItem('🥥', '椰漿飯', 'boom', '#22c55e'), null, 'malaysia');
addEnt('ID', '印尼', 'Indonesia', 'country', 'resize', mkItem('🍢', '沙嗲肉串', 'triple', '#f97316'), null, 'indonesia');
addEnt('PH', '菲律賓', 'Philippines', 'country', 'teleport', mkItem('🥭', '芒果冰沙', 'boom', '#facc15'), null, 'philippines');
addEnt('TH', '泰國', 'Thailand', 'country', 'shrink', mkItem('🌶️', '冬蔭功', 'trap', '#ef4444'), null, 'thailand');
addEnt('VN', '越南', 'Vietnam', 'country', 'teleport', mkItem('🍜', '河粉旋風', 'boom', '#fb923c'), null, 'vietnam');
addEnt('KH', '柬埔寨', 'Cambodia', 'country', 'resize', mkItem('🏛️', '吳哥石印', 'trap', '#3b82f6'), null, 'cambodia');
addEnt('LA', '寮國', 'Laos', 'country', 'teleport', mkItem('🍚', '糯米飯團', 'proj', '#eab308'), null, 'laos');
addEnt('MM', '緬甸', 'Myanmar', 'country', 'shrink', mkItem('🍵', '茶葉沙拉', 'trap', '#22c55e'), null, 'myanmar burma');
addEnt('BN', '汶萊', 'Brunei', 'country', 'resize', mkItem('🛢️', '黃金油桶', 'buff', '#facc15'), null, 'brunei');
addEnt('TL', '東帝汶', 'Timor-Leste', 'country', 'teleport', mkItem('☕', '高原咖啡', 'buff', '#92400e'), null, 'east timor');
addEnt('IN', '印度', 'India', 'country', 'resize', mkItem('🍛', '咖哩旋風', 'triple', '#f97316'), null, 'india');
addEnt('PK', '巴基斯坦', 'Pakistan', 'country', 'shrink', mkItem('🥙', '坦都里烤餅', 'boom', '#16a34a'), null, 'pakistan');
addEnt('BD', '孟加拉', 'Bangladesh', 'country', 'teleport', mkItem('🐟', '鰣魚飛盤', 'boom', '#10b981'), null, 'bangladesh');
addEnt('LK', '斯里蘭卡', 'Sri Lanka', 'country', 'shrink', mkItem('🍵', '錫蘭紅茶', 'buff', '#ea580c'), null, 'sri lanka');
addEnt('NP', '尼泊爾', 'Nepal', 'country', 'teleport', mkItem('🏔️', '喜馬拉雅雪球', 'triple', '#e0f2fe'), null, 'nepal');
addEnt('BT', '不丹', 'Bhutan', 'country', 'resize', mkItem('🐉', '雷龍護體', 'buff', '#f59e0b'), null, 'bhutan');
addEnt('MV', '馬爾地夫', 'Maldives', 'country', 'teleport', mkItem('🐚', '珊瑚貝殼', 'boom', '#38bdf8'), null, 'maldives');
addEnt('AF', '阿富汗', 'Afghanistan', 'country', 'shrink', mkItem('🥙', '烤饢飛餅', 'boom', '#16a34a'), null, 'afghanistan kabul');
addEnt('KZ', '哈薩克', 'Kazakhstan', 'country', 'resize', mkItem('🦅', '金鷹迴旋', 'boom', '#38bdf8'), null, 'kazakhstan');
addEnt('UZ', '烏茲別克', 'Uzbekistan', 'country', 'teleport', mkItem('🍚', '抓飯香彈', 'triple', '#0ea5e9'), null, 'uzbekistan');
addEnt('KG', '吉爾吉斯', 'Kyrgyzstan', 'country', 'shrink', mkItem('🐎', '天山駿馬', 'buff', '#ef4444'), null, 'kyrgyzstan');
addEnt('TJ', '塔吉克', 'Tajikistan', 'country', 'resize', mkItem('🏔️', '帕米爾石', 'proj', '#22c55e'), null, 'tajikistan');
addEnt('TM', '土庫曼', 'Turkmenistan', 'country', 'teleport', mkItem('🧶', '地毯旋風', 'trap', '#dc2626'), null, 'turkmenistan');
addEnt('TR', '土耳其', 'Turkey', 'country', 'shrink', mkItem('🍦', '土耳其冰', 'boom', '#ef4444'), null, 'turkiye');
addEnt('SA', '沙烏地阿拉伯', 'Saudi Arabia', 'country', 'teleport', mkItem('⚔️', '彎刀迴旋', 'boom', '#15803d'), null, 'saudi');
addEnt('IR', '伊朗', 'Iran', 'country', 'resize', mkItem('🧶', '波斯飛毯', 'buff', '#dc2626'), null, 'iran persia');
addEnt('IQ', '伊拉克', 'Iraq', 'country', 'shrink', mkItem('🌴', '椰棗飛彈', 'triple', '#15803d'), null, 'iraq');
addEnt('IL', '以色列', 'Israel', 'country', 'teleport', mkItem('✡️', '六芒飛輪', 'boom', '#2563eb'), null, 'israel');
addEnt('PS', '巴勒斯坦', 'Palestine', 'country', 'shrink', mkItem('🫒', '橄欖枝', 'trap', '#16a34a'), null, 'palestine');
addEnt('SY', '敘利亞', 'Syria', 'country', 'resize', mkItem('🌹', '大馬士革玫瑰', 'triple', '#16a34a'), null, 'syria');
addEnt('JO', '約旦', 'Jordan', 'country', 'teleport', mkItem('🏜️', '佩特拉砂', 'trap', '#d97706'), null, 'jordan');
addEnt('LB', '黎巴嫩', 'Lebanon', 'country', 'shrink', mkItem('🌲', '雪松盾牌', 'buff', '#16a34a'), null, 'lebanon');
addEnt('YE', '葉門', 'Yemen', 'country', 'resize', mkItem('☕', '摩卡咖啡', 'buff', '#78350f'), null, 'yemen');
addEnt('AE', '阿聯酋', 'UAE', 'country', 'teleport', mkItem('🏙️', '帆船衝鋒', 'buff', '#38bdf8'), null, 'dubai uae');
addEnt('QA', '卡達', 'Qatar', 'country', 'shrink', mkItem('⚽', '世足金球', 'boom', '#be123c'), null, 'qatar');
addEnt('KW', '科威特', 'Kuwait', 'country', 'resize', mkItem('💧', '水塔光束', 'proj', '#0ea5e9'), null, 'kuwait');
addEnt('BH', '巴林', 'Bahrain', 'country', 'teleport', mkItem('💎', '珍珠光波', 'triple', '#f43f5e'), null, 'bahrain');
addEnt('OM', '阿曼', 'Oman', 'country', 'shrink', mkItem('🌿', '乳香雲霧', 'trap', '#22c55e'), null, 'oman');
addEnt('AM', '亞美尼亞', 'Armenia', 'country', 'resize', mkItem('🍑', '金杏飛彈', 'triple', '#f59e0b'), null, 'armenia');
addEnt('AZ', '亞塞拜然', 'Azerbaijan', 'country', 'teleport', mkItem('🔥', '烈焰之火', 'triple', '#ef4444'), null, 'azerbaijan');
addEnt('GE', '喬治亞', 'Georgia', 'country', 'shrink', mkItem('🍇', '葡萄酒樽', 'buff', '#be123c'), null, 'georgia');

// 歐洲（50：含英國四構成國 + 科索沃 + 梵蒂岡）
addEnt('GB', '英國', 'United Kingdom', 'country', 'teleport', mkItem('🫖', '英式紅茶', 'buff', '#2563eb'), null, 'uk britain');
addEnt('GB-ENG', '英格蘭', 'England', 'country', 'teleport', mkItem('🐟', '炸魚薯條', 'triple', '#f59e0b'), null, 'england london');
addEnt('GB-SCT', '蘇格蘭', 'Scotland', 'country', 'shrink', mkItem('🎵', '蘇格蘭風笛', 'trap', '#0284c7'), null, 'scotland edinburgh');
addEnt('GB-WLS', '威爾斯', 'Wales', 'country', 'resize', mkItem('🔥', '紅龍烈焰', 'triple', '#dc2626'), null, 'wales cardiff dragon');
addEnt('GB-NIR', '北愛爾蘭', 'Northern Ireland', 'country', 'teleport', mkItem('🍀', '幸運酢漿草', 'buff', '#16a34a'), null, 'northern ireland belfast');
addEnt('IE', '愛爾蘭', 'Ireland', 'country', 'shrink', mkItem('🍀', '四葉草', 'buff', '#22c55e'), null, 'ireland dublin');
addEnt('FR', '法國', 'France', 'country', 'resize', mkItem('🥖', '長棍麵包', 'boom', '#f59e0b'), null, 'france paris');
addEnt('DE', '德國', 'Germany', 'country', 'shrink', mkItem('🥨', '扭結餅', 'boom', '#facc15'), null, 'germany berlin');
addEnt('IT', '義大利', 'Italy', 'country', 'teleport', mkItem('🍕', '披薩飛盤', 'boom', '#ef4444'), null, 'italy rome');
addEnt('ES', '西班牙', 'Spain', 'country', 'resize', mkItem('🥘', '海鮮燉飯', 'trap', '#f97316'), null, 'spain madrid');
addEnt('PT', '葡萄牙', 'Portugal', 'country', 'teleport', mkItem('🥧', '葡式蛋塔', 'triple', '#facc15'), null, 'portugal');
addEnt('NL', '荷蘭', 'Netherlands', 'country', 'shrink', mkItem('🌷', '鬱金香', 'triple', '#f97316'), null, 'holland dutch');
addEnt('BE', '比利時', 'Belgium', 'country', 'resize', mkItem('🧇', '鬆餅飛盤', 'boom', '#f59e0b'), null, 'belgium');
addEnt('LU', '盧森堡', 'Luxembourg', 'country', 'teleport', mkItem('🏰', '堡壘護盾', 'buff', '#38bdf8'), null, 'luxembourg');
addEnt('CH', '瑞士', 'Switzerland', 'country', 'shrink', mkItem('🧀', '起司盾牌', 'buff', '#facc15'), null, 'swiss');
addEnt('AT', '奧地利', 'Austria', 'country', 'resize', mkItem('🎻', '維也納琴音', 'trap', '#ef4444'), null, 'austria');
addEnt('SE', '瑞典', 'Sweden', 'country', 'teleport', mkItem('🪑', '組裝家具', 'proj', '#3b82f6'), null, 'sweden');
addEnt('NO', '挪威', 'Norway', 'country', 'shrink', mkItem('🪓', '維京戰斧', 'boom', '#ef4444'), null, 'norway');
addEnt('DK', '丹麥', 'Denmark', 'country', 'resize', mkItem('🧱', '積木地雷', 'trap', '#ef4444'), null, 'denmark lego');
addEnt('FI', '芬蘭', 'Finland', 'country', 'teleport', mkItem('🔥', '桑拿蒸汽', 'trap', '#38bdf8'), null, 'finland');
addEnt('IS', '冰島', 'Iceland', 'country', 'shrink', mkItem('❄️', '冰火雙環', 'triple', '#7dd3fc'), null, 'iceland');
addEnt('PL', '波蘭', 'Poland', 'country', 'resize', mkItem('🥟', '波蘭餃子', 'triple', '#ef4444'), null, 'poland');
addEnt('CZ', '捷克', 'Czechia', 'country', 'teleport', mkItem('🍺', '啤酒泡', 'buff', '#f59e0b'), null, 'czech');
addEnt('SK', '斯洛伐克', 'Slovakia', 'country', 'shrink', mkItem('⛰️', '塔特拉石', 'proj', '#3b82f6'), null, 'slovakia');
addEnt('HU', '匈牙利', 'Hungary', 'country', 'resize', mkItem('🌶️', '紅椒燉肉', 'triple', '#dc2626'), null, 'hungary');
addEnt('RO', '羅馬尼亞', 'Romania', 'country', 'teleport', mkItem('🦇', '古堡蝙蝠', 'boom', '#7c3aed'), null, 'romania');
addEnt('BG', '保加利亞', 'Bulgaria', 'country', 'shrink', mkItem('🌹', '玫瑰精油', 'buff', '#f472b6'), null, 'bulgaria');
addEnt('GR', '希臘', 'Greece', 'country', 'resize', mkItem('🏛️', '神殿石柱', 'proj', '#38bdf8'), null, 'greece');
addEnt('HR', '克羅埃西亞', 'Croatia', 'country', 'teleport', mkItem('⚽', '格子足球', 'boom', '#ef4444'), null, 'croatia');
addEnt('RS', '塞爾維亞', 'Serbia', 'country', 'shrink', mkItem('🎾', '網球爆扣', 'proj', '#facc15'), null, 'serbia');
addEnt('SI', '斯洛維尼亞', 'Slovenia', 'country', 'resize', mkItem('🐉', '碧湖龍影', 'buff', '#22c55e'), null, 'slovenia');
addEnt('BA', '波士尼亞', 'Bosnia and Herzegovina', 'country', 'teleport', mkItem('☕', '銅壺咖啡', 'buff', '#facc15'), null, 'bosnia 赫塞哥維納');
addEnt('ME', '蒙特內哥羅', 'Montenegro', 'country', 'shrink', mkItem('⛰️', '黑山盾擊', 'buff', '#dc2626'), null, 'montenegro');
addEnt('MK', '北馬其頓', 'North Macedonia', 'country', 'resize', mkItem('☀️', '金陽脈衝', 'triple', '#facc15'), null, 'north macedonia');
addEnt('AL', '阿爾巴尼亞', 'Albania', 'country', 'teleport', mkItem('🦅', '雙頭鷹擊', 'boom', '#dc2626'), null, 'albania');
addEnt('XK', '科索沃', 'Kosovo', 'country', 'shrink', mkItem('⭐', '六星閃光', 'triple', '#facc15'), null, 'kosovo');
addEnt('UA', '烏克蘭', 'Ukraine', 'country', 'teleport', mkItem('🌻', '向日葵波', 'triple', '#facc15'), null, 'ukraine');
addEnt('BY', '白俄羅斯', 'Belarus', 'country', 'resize', mkItem('🥔', '馬鈴薯彈', 'proj', '#d97706'), null, 'belarus');
addEnt('RU', '俄羅斯', 'Russia', 'country', 'shrink', mkItem('🪆', '俄羅斯娃娃', 'triple', '#ef4444'), null, 'russia moscow');
addEnt('MD', '摩爾多瓦', 'Moldova', 'country', 'teleport', mkItem('🍇', '葡萄迴旋', 'boom', '#a855f7'), null, 'moldova');
addEnt('EE', '愛沙尼亞', 'Estonia', 'country', 'shrink', mkItem('💻', '數碼脈衝', 'proj', '#38bdf8'), null, 'estonia');
addEnt('LV', '拉脫維亞', 'Latvia', 'country', 'resize', mkItem('🌲', '琥珀松果', 'boom', '#b45309'), null, 'latvia');
addEnt('LT', '立陶宛', 'Lithuania', 'country', 'teleport', mkItem('🏀', '籃球三分', 'proj', '#f97316'), null, 'lithuania');
addEnt('CY', '塞普勒斯', 'Cyprus', 'country', 'shrink', mkItem('🧀', '烤起司塊', 'boom', '#f59e0b'), null, 'cyprus');
addEnt('MT', '馬爾他', 'Malta', 'country', 'resize', mkItem('🛡️', '騎士十字', 'buff', '#ef4444'), null, 'malta');
addEnt('MC', '摩納哥', 'Monaco', 'country', 'teleport', mkItem('🏎️', 'F1 衝刺', 'buff', '#ef4444'), null, 'monaco');
addEnt('AD', '安道爾', 'Andorra', 'country', 'shrink', mkItem('🎿', '高山滑雪', 'buff', '#38bdf8'), null, 'andorra');
addEnt('SM', '聖馬利諾', 'San Marino', 'country', 'resize', mkItem('🏰', '三塔守衛', 'trap', '#60a5fa'), null, 'san marino');
addEnt('VA', '梵蒂岡', 'Vatican City', 'country', 'teleport', mkItem('✨', '聖光護盾', 'buff', '#facc15'), null, 'vatican pope');
addEnt('LI', '列支敦斯登', 'Liechtenstein', 'country', 'shrink', mkItem('👑', '皇冠衝擊', 'proj', '#facc15'), null, 'liechtenstein');

// 美洲（35）
addEnt('US', '美國', 'United States', 'country', 'shrink', mkItem('🍔', '漢堡炸彈', 'triple', '#f59e0b'), null, 'usa america');
addEnt('CA', '加拿大', 'Canada', 'country', 'teleport', mkItem('🍁', '楓葉飛鏢', 'boom', '#ef4444'), null, 'canada');
addEnt('MX', '墨西哥', 'Mexico', 'country', 'resize', mkItem('🌮', '塔可旋風', 'triple', '#22c55e'), null, 'mexico');
addEnt('GT', '瓜地馬拉', 'Guatemala', 'country', 'teleport', mkItem('🦜', '鳳尾綠咬鵑', 'boom', '#10b981'), null, 'guatemala');
addEnt('BZ', '貝里斯', 'Belize', 'country', 'shrink', mkItem('🕳️', '大藍洞渦', 'trap', '#0284c7'), null, 'belize');
addEnt('HN', '宏都拉斯', 'Honduras', 'country', 'resize', mkItem('⭐', '青藍五星', 'triple', '#06b6d4'), null, 'honduras');
addEnt('SV', '薩爾瓦多', 'El Salvador', 'country', 'teleport', mkItem('🌽', '玉米餅', 'proj', '#facc15'), null, 'el salvador');
addEnt('NI', '尼加拉瓜', 'Nicaragua', 'country', 'shrink', mkItem('🌋', '火山彈', 'triple', '#f97316'), null, 'nicaragua');
addEnt('CR', '哥斯大黎加', 'Costa Rica', 'country', 'resize', mkItem('🦥', '樹懶緩速', 'trap', '#22c55e'), null, 'costa rica');
addEnt('PA', '巴拿馬', 'Panama', 'country', 'teleport', mkItem('🚢', '運河浪潮', 'proj', '#3b82f6'), null, 'panama');
addEnt('CU', '古巴', 'Cuba', 'country', 'shrink', mkItem('🎺', '爵士音浪', 'trap', '#ef4444'), null, 'cuba');
addEnt('JM', '牙買加', 'Jamaica', 'country', 'resize', mkItem('⚡', '閃電衝鋒', 'buff', '#facc15'), null, 'jamaica bolt');
addEnt('HT', '海地', 'Haiti', 'country', 'teleport', mkItem('🥁', '海地手鼓', 'trap', '#3b82f6'), null, 'haiti');
addEnt('DO', '多明尼加', 'Dominican Republic', 'country', 'shrink', mkItem('⚾', '全壘打球', 'proj', '#ef4444'), null, 'dominican');
addEnt('BS', '巴哈馬', 'Bahamas', 'country', 'resize', mkItem('🏝️', '藍海貝浪', 'buff', '#06b6d4'), null, 'bahamas');
addEnt('BB', '巴貝多', 'Barbados', 'country', 'teleport', mkItem('🔱', '海神三叉戟', 'boom', '#facc15'), null, 'barbados');
addEnt('TT', '千里達', 'Trinidad and Tobago', 'country', 'shrink', mkItem('🥁', '鋼鼓迴響', 'triple', '#ef4444'), null, 'trinidad');
addEnt('AG', '安地卡', 'Antigua and Barbuda', 'country', 'resize', mkItem('⛵', '帆船衝浪', 'buff', '#facc15'), null, 'antigua');
addEnt('DM', '多米尼克', 'Dominica', 'country', 'teleport', mkItem('🦜', '帝王鸚鵡', 'boom', '#a855f7'), null, 'dominica');
addEnt('GD', '格瑞那達', 'Grenada', 'country', 'shrink', mkItem('🌰', '肉豆蔻彈', 'triple', '#f59e0b'), null, 'grenada');
addEnt('KN', '聖克里斯多福', 'Saint Kitts and Nevis', 'country', 'resize', mkItem('⭐', '雙星閃擊', 'triple', '#22c55e'), null, 'saint kitts');
addEnt('LC', '聖露西亞', 'Saint Lucia', 'country', 'teleport', mkItem('🔺', '雙峰三角', 'proj', '#38bdf8'), null, 'saint lucia');
addEnt('VC', '聖文森', 'Saint Vincent', 'country', 'shrink', mkItem('💎', '翠綠寶石', 'triple', '#10b981'), null, 'saint vincent');
addEnt('CO', '哥倫比亞', 'Colombia', 'country', 'resize', mkItem('☕', '咖啡衝能', 'buff', '#facc15'), null, 'colombia');
addEnt('VE', '委內瑞拉', 'Venezuela', 'country', 'teleport', mkItem('💧', '天使瀑布', 'proj', '#38bdf8'), null, 'venezuela');
addEnt('GY', '蓋亞那', 'Guyana', 'country', 'shrink', mkItem('🏹', '黃金箭頭', 'proj', '#facc15'), null, 'guyana');
addEnt('SR', '蘇利南', 'Suriname', 'country', 'resize', mkItem('⭐', '金星旋風', 'boom', '#facc15'), null, 'suriname');
addEnt('EC', '厄瓜多', 'Ecuador', 'country', 'teleport', mkItem('🐢', '巨龜裝甲', 'buff', '#22c55e'), null, 'ecuador');
addEnt('PE', '秘魯', 'Peru', 'country', 'shrink', mkItem('🦙', '羊駝口水', 'triple', '#ef4444'), null, 'peru');
addEnt('BR', '巴西', 'Brazil', 'country', 'resize', mkItem('⚽', '森巴足球', 'boom', '#22c55e'), null, 'brazil');
addEnt('BO', '玻利維亞', 'Bolivia', 'country', 'teleport', mkItem('🪞', '天空之鏡', 'buff', '#38bdf8'), null, 'bolivia');
addEnt('PY', '巴拉圭', 'Paraguay', 'country', 'shrink', mkItem('🧉', '馬黛茶', 'buff', '#16a34a'), null, 'paraguay');
addEnt('CL', '智利', 'Chile', 'country', 'resize', mkItem('🍷', '安第斯紅酒', 'proj', '#dc2626'), null, 'chile');
addEnt('AR', '阿根廷', 'Argentina', 'country', 'teleport', mkItem('⚽', '探戈金球', 'boom', '#38bdf8'), null, 'argentina messi');
addEnt('UY', '烏拉圭', 'Uruguay', 'country', 'shrink', mkItem('☀️', '五月太陽', 'triple', '#facc15'), null, 'uruguay');

// 大洋洲（14）
addEnt('AU', '澳洲', 'Australia', 'country', 'teleport', mkItem('🪃', '澳洲迴力鏢', 'boom', '#f97316'), null, 'australia');
addEnt('NZ', '紐西蘭', 'New Zealand', 'country', 'shrink', mkItem('🥝', '奇異果彈', 'triple', '#22c55e'), null, 'new zealand');
addEnt('PG', '巴布亞紐幾內亞', 'Papua New Guinea', 'country', 'resize', mkItem('🐦', '極樂鳥羽', 'boom', '#facc15'), null, 'png');
addEnt('FJ', '斐濟', 'Fiji', 'country', 'teleport', mkItem('💧', '純淨礦泉', 'buff', '#38bdf8'), null, 'fiji');
addEnt('SB', '索羅門群島', 'Solomon Islands', 'country', 'shrink', mkItem('🐚', '貝幣飛盤', 'boom', '#facc15'), null, 'solomon');
addEnt('VU', '萬那杜', 'Vanuatu', 'country', 'resize', mkItem('🌋', '火山岩彈', 'triple', '#ef4444'), null, 'vanuatu');
addEnt('WS', '薩摩亞', 'Samoa', 'country', 'teleport', mkItem('🏉', '橄欖衝鋒', 'buff', '#ef4444'), null, 'samoa');
addEnt('TO', '東加', 'Tonga', 'country', 'shrink', mkItem('🐳', '座頭鯨浪', 'proj', '#dc2626'), null, 'tonga');
addEnt('KI', '吉里巴斯', 'Kiribati', 'country', 'resize', mkItem('🐦', '軍艦鳥翼', 'boom', '#facc15'), null, 'kiribati');
addEnt('FM', '密克羅尼西亞', 'Micronesia', 'country', 'teleport', mkItem('⭐', '四星水波', 'triple', '#38bdf8'), null, 'micronesia');
addEnt('MH', '馬紹爾群島', 'Marshall Islands', 'country', 'shrink', mkItem('🌟', '二十四芒', 'boom', '#f97316'), null, 'marshall');
addEnt('PW', '帛琉', 'Palau', 'country', 'resize', mkItem('🪼', '水母護盾', 'buff', '#facc15'), null, 'palau');
addEnt('NR', '諾魯', 'Nauru', 'country', 'teleport', mkItem('⭐', '十二角星', 'proj', '#facc15'), null, 'nauru');
addEnt('TV', '吐瓦魯', 'Tuvalu', 'country', 'shrink', mkItem('🌊', '九星浪濤', 'triple', '#38bdf8'), null, 'tuvalu');

// 非洲（54）
addEnt('EG', '埃及', 'Egypt', 'country', 'shrink', mkItem('🔺', '金字塔印', 'trap', '#facc15'), null, 'egypt');
addEnt('LY', '利比亞', 'Libya', 'country', 'teleport', mkItem('🌙', '新月沙暴', 'trap', '#22c55e'), null, 'libya');
addEnt('TN', '突尼西亞', 'Tunisia', 'country', 'resize', mkItem('🫒', '橄欖油彈', 'proj', '#ef4444'), null, 'tunisia');
addEnt('DZ', '阿爾及利亞', 'Algeria', 'country', 'teleport', mkItem('🦊', '耳廓狐跑', 'buff', '#22c55e'), null, 'algeria');
addEnt('MA', '摩洛哥', 'Morocco', 'country', 'shrink', mkItem('🫖', '薄荷茶', 'buff', '#dc2626'), null, 'morocco');
addEnt('SD', '蘇丹', 'Sudan', 'country', 'resize', mkItem('🏜️', '沙塵陣', 'trap', '#f59e0b'), null, 'sudan');
addEnt('SS', '南蘇丹', 'South Sudan', 'country', 'teleport', mkItem('⭐', '希望之星', 'proj', '#facc15'), null, 'south sudan');
addEnt('ER', '厄利垂亞', 'Eritrea', 'country', 'shrink', mkItem('🌿', '金枝飛輪', 'boom', '#eab308'), null, 'eritrea');
addEnt('DJ', '吉布地', 'Djibouti', 'country', 'resize', mkItem('🧂', '鹽湖結晶', 'trap', '#38bdf8'), null, 'djibouti');
addEnt('ET', '衣索比亞', 'Ethiopia', 'country', 'teleport', mkItem('☕', '耶加雪菲', 'buff', '#22c55e'), null, 'ethiopia');
addEnt('SO', '索馬利亞', 'Somalia', 'country', 'shrink', mkItem('⭐', '白星飛彈', 'proj', '#38bdf8'), null, 'somalia');
addEnt('KE', '肯亞', 'Kenya', 'country', 'resize', mkItem('🛡️', '馬賽長矛', 'triple', '#dc2626'), null, 'kenya');
addEnt('UG', '烏干達', 'Uganda', 'country', 'teleport', mkItem('🐦', '灰冠鶴', 'boom', '#facc15'), null, 'uganda');
addEnt('TZ', '坦尚尼亞', 'Tanzania', 'country', 'shrink', mkItem('🦓', '草原奔騰', 'buff', '#22c55e'), null, 'tanzania');
addEnt('RW', '盧安達', 'Rwanda', 'country', 'resize', mkItem('☀️', '千丘日光', 'triple', '#facc15'), null, 'rwanda');
addEnt('BI', '蒲隆地', 'Burundi', 'country', 'teleport', mkItem('🥁', '皇家戰鼓', 'trap', '#dc2626'), null, 'burundi');
addEnt('CD', '剛果民主共和國', 'DR Congo', 'country', 'shrink', mkItem('💎', '鑽石星雨', 'triple', '#38bdf8'), null, 'drc congo');
addEnt('CG', '剛果共和國', 'Republic of the Congo', 'country', 'resize', mkItem('🌴', '雨林藤蔓', 'trap', '#22c55e'), null, 'congo');
addEnt('GA', '加彭', 'Gabon', 'country', 'teleport', mkItem('🐘', '森象護盾', 'buff', '#16a34a'), null, 'gabon');
addEnt('GQ', '赤道幾內亞', 'Equatorial Guinea', 'country', 'shrink', mkItem('🌳', '絲棉樹影', 'trap', '#16a34a'), null, 'equatorial guinea');
addEnt('CF', '中非共和國', 'Central African Republic', 'country', 'resize', mkItem('⭐', '中非十字', 'proj', '#facc15'), null, 'car');
addEnt('CM', '喀麥隆', 'Cameroon', 'country', 'teleport', mkItem('🦁', '雄獅咆哮', 'boom', '#22c55e'), null, 'cameroon');
addEnt('NG', '奈及利亞', 'Nigeria', 'country', 'shrink', mkItem('🍚', '喬洛夫飯', 'triple', '#16a34a'), null, 'nigeria');
addEnt('NE', '尼日', 'Niger', 'country', 'resize', mkItem('☀️', '橘陽熱浪', 'triple', '#f97316'), null, 'niger');
addEnt('TD', '查德', 'Chad', 'country', 'teleport', mkItem('🏜️', '沙漠旋風', 'trap', '#facc15'), null, 'chad');
addEnt('ML', '馬利', 'Mali', 'country', 'shrink', mkItem('🎶', '金沙樂音', 'trap', '#facc15'), null, 'mali');
addEnt('BF', '布吉納法索', 'Burkina Faso', 'country', 'resize', mkItem('⭐', '金星飛刀', 'boom', '#ef4444'), null, 'burkina faso');
addEnt('SN', '塞內加爾', 'Senegal', 'country', 'teleport', mkItem('🦁', '特蘭加獅', 'buff', '#22c55e'), null, 'senegal');
addEnt('GM', '甘比亞', 'Gambia', 'country', 'shrink', mkItem('🌊', '河谷流彈', 'proj', '#2563eb'), null, 'gambia');
addEnt('GW', '幾內亞比索', 'Guinea-Bissau', 'country', 'resize', mkItem('🥜', '腰果三連', 'triple', '#f59e0b'), null, 'guinea bissau');
addEnt('GN', '幾內亞', 'Guinea', 'country', 'teleport', mkItem('🎵', '金杯鼓', 'trap', '#dc2626'), null, 'guinea');
addEnt('SL', '獅子山', 'Sierra Leone', 'country', 'shrink', mkItem('💎', '星鑽射線', 'proj', '#38bdf8'), null, 'sierra leone');
addEnt('LR', '賴比瑞亞', 'Liberia', 'country', 'resize', mkItem('⭐', '孤星護盾', 'buff', '#2563eb'), null, 'liberia');
addEnt('CI', '象牙海岸', 'Ivory Coast', 'country', 'teleport', mkItem('🍫', '可可飛彈', 'triple', '#f97316'), null, 'cote divoire');
addEnt('GH', '迦納', 'Ghana', 'country', 'shrink', mkItem('⭐', '黑星衝刺', 'buff', '#facc15'), null, 'ghana');
addEnt('TG', '多哥', 'Togo', 'country', 'resize', mkItem('🌴', '棕櫚葉鏢', 'boom', '#22c55e'), null, 'togo');
addEnt('BJ', '貝南', 'Benin', 'country', 'teleport', mkItem('🎭', '部落面具', 'trap', '#eab308'), null, 'benin');
addEnt('MR', '茅利塔尼亞', 'Mauritania', 'country', 'shrink', mkItem('🌙', '金月沙盾', 'buff', '#22c55e'), null, 'mauritania');
addEnt('CV', '維德角', 'Cabo Verde', 'country', 'resize', mkItem('🎸', '十星弦音', 'triple', '#2563eb'), null, 'cabo verde');
addEnt('ST', '聖多美普林西比', 'Sao Tome and Principe', 'country', 'teleport', mkItem('🍫', '雙星可可', 'boom', '#facc15'), null, 'sao tome');
addEnt('AO', '安哥拉', 'Angola', 'country', 'shrink', mkItem('⚙️', '齒輪飛刃', 'boom', '#facc15'), null, 'angola');
addEnt('ZM', '尚比亞', 'Zambia', 'country', 'resize', mkItem('🦅', '魚鷹俯衝', 'proj', '#f97316'), null, 'zambia');
addEnt('ZW', '辛巴威', 'Zimbabwe', 'country', 'teleport', mkItem('🗿', '石鳥印', 'trap', '#22c55e'), null, 'zimbabwe');
addEnt('MW', '馬拉威', 'Malawi', 'country', 'shrink', mkItem('🌅', '湖畔朝陽', 'triple', '#dc2626'), null, 'malawi');
addEnt('MZ', '莫三比克', 'Mozambique', 'country', 'resize', mkItem('🦐', '烤蝦串彈', 'triple', '#f59e0b'), null, 'mozambique');
addEnt('MG', '馬達加斯加', 'Madagascar', 'country', 'teleport', mkItem('🐒', '狐猴跳躍', 'buff', '#22c55e'), null, 'madagascar');
addEnt('KM', '葛摩', 'Comoros', 'country', 'shrink', mkItem('🌺', '香水花霧', 'trap', '#facc15'), null, 'comoros');
addEnt('MU', '模里西斯', 'Mauritius', 'country', 'resize', mkItem('🐦', '渡渡鳥羽', 'boom', '#ef4444'), null, 'mauritius');
addEnt('SC', '塞席爾', 'Seychelles', 'country', 'teleport', mkItem('🌈', '五色浪芒', 'triple', '#38bdf8'), null, 'seychelles');
addEnt('NA', '納米比亞', 'Namibia', 'country', 'shrink', mkItem('☀️', '金沙旭日', 'triple', '#facc15'), null, 'namibia');
addEnt('BW', '波札那', 'Botswana', 'country', 'resize', mkItem('💎', '藍鑽波', 'proj', '#38bdf8'), null, 'botswana');
addEnt('SZ', '史瓦帝尼', 'Eswatini', 'country', 'teleport', mkItem('🛡️', '黑白戰盾', 'buff', '#dc2626'), null, 'eswatini swaziland');
addEnt('LS', '賴索托', 'Lesotho', 'country', 'shrink', mkItem('👒', '草帽旋風', 'boom', '#2563eb'), null, 'lesotho');
addEnt('ZA', '南非', 'South Africa', 'country', 'resize', mkItem('🌈', '彩虹衝擊', 'triple', '#22c55e'), null, 'south africa');

// --- 3B. 海外領土（45 顆） ---
addEnt('HK', '香港', 'Hong Kong', 'territory', 'teleport', mkItem('🥟', '港式點心', 'triple', '#ef4444'), null, 'hong kong hk');
addEnt('MO', '澳門', 'Macau', 'territory', 'shrink', mkItem('🥧', '葡撻連彈', 'triple', '#10b981'), null, 'macau mo');
addEnt('CX', '聖誕島', 'Christmas Island', 'territory', 'teleport', mkItem('🦀', '聖誕紅蟹', 'triple', '#ef4444'), null, 'christmas island');
addEnt('CC', '庫庫斯（基林）群島', 'Cocos (Keeling) Islands', 'territory', 'resize', mkItem('🥥', '珊瑚椰子', 'boom', '#22c55e'), null, '庫庫斯 科科斯 基林 cocos keeling');
addEnt('PR', '波多黎各', 'Puerto Rico', 'territory', 'shrink', mkItem('🎶', '森巴鼓浪', 'trap', '#ef4444'), null, 'puerto rico');
addEnt('GU', '關島', 'Guam', 'territory', 'teleport', mkItem('⛵', '帆船迴旋', 'boom', '#38bdf8'), null, 'guam');
addEnt('VI', '美屬維京群島', 'US Virgin Islands', 'territory', 'resize', mkItem('🦅', '金鷹快箭', 'proj', '#facc15'), null, 'usvi');
addEnt('AS', '美屬薩摩亞', 'American Samoa', 'territory', 'shrink', mkItem('🥥', '椰林波浪', 'triple', '#ef4444'), null, 'american samoa');
addEnt('MP', '北馬里亞納群島', 'Northern Mariana Islands', 'territory', 'teleport', mkItem('🌺', '花環護盾', 'buff', '#38bdf8'), null, 'mariana');
addEnt('BM', '百慕達', 'Bermuda', 'territory', 'resize', mkItem('🔺', '神秘三角', 'trap', '#dc2626'), null, 'bermuda');
addEnt('KY', '開曼群島', 'Cayman Islands', 'territory', 'teleport', mkItem('🐢', '綠蠵龜盾', 'buff', '#0284c7'), null, 'cayman');
addEnt('VG', '英屬維京群島', 'British Virgin Islands', 'territory', 'shrink', mkItem('🪔', '神燈光芒', 'triple', '#facc15'), null, 'bvi');
addEnt('FK', '福克蘭群島', 'Falkland Islands', 'territory', 'resize', mkItem('🐧', '企鵝滑行', 'buff', '#38bdf8'), null, 'falkland');
addEnt('IO', '英屬印度洋領地', 'British Indian Ocean Territory', 'territory', 'teleport', mkItem('🌊', '藍白波紋', 'triple', '#2563eb'), null, 'biot chagos');
addEnt('TC', '土克斯及開科斯', 'Turks and Caicos', 'territory', 'shrink', mkItem('🐚', '粉紅海螺', 'boom', '#f472b6'), null, 'turks caicos');
addEnt('AI', '安圭拉', 'Anguilla', 'territory', 'resize', mkItem('🐬', '三海豚浪', 'triple', '#f97316'), null, 'anguilla');
addEnt('MS', '蒙特塞拉特', 'Montserrat', 'territory', 'teleport', mkItem('🎵', '金豎琴音', 'trap', '#06b6d4'), null, 'montserrat');
addEnt('SH', '聖赫勒拿', 'Saint Helena', 'territory', 'shrink', mkItem('⛵', '遠洋帆船', 'proj', '#38bdf8'), null, 'saint helena');
addEnt('PN', '皮特肯群島', 'Pitcairn Islands', 'territory', 'resize', mkItem('⚓', '鐵錨迴旋', 'boom', '#15803d'), null, 'pitcairn');
addEnt('GS', '南喬治亞', 'South Georgia', 'territory', 'teleport', mkItem('🧊', '極地冰塊', 'triple', '#7dd3fc'), null, 'south georgia');
addEnt('GI', '直布羅陀', 'Gibraltar', 'territory', 'shrink', mkItem('🔑', '黃金鑰匙', 'boom', '#facc15'), null, 'gibraltar');
addEnt('IM', '曼島', 'Isle of Man', 'territory', 'resize', mkItem('🦵', '三曲腿輪', 'boom', '#dc2626'), null, 'isle of man');
addEnt('JE', '澤西島', 'Jersey', 'territory', 'teleport', mkItem('🥛', '鮮乳護盾', 'buff', '#facc15'), null, 'jersey');
addEnt('GG', '根西島', 'Guernsey', 'territory', 'shrink', mkItem('✝️', '金十字波', 'triple', '#facc15'), null, 'guernsey');
addEnt('AW', '阿魯巴', 'Aruba', 'territory', 'resize', mkItem('⭐', '紅四角星', 'proj', '#ef4444'), null, 'aruba');
addEnt('CW', '庫拉索', 'Curacao', 'territory', 'teleport', mkItem('🍹', '藍橙調酒', 'buff', '#0284c7'), null, 'curacao');
addEnt('SX', '荷屬聖馬丁', 'Sint Maarten', 'territory', 'shrink', mkItem('✈️', '低空噴射', 'buff', '#ef4444'), null, 'sint maarten');
addEnt('BQ', '加勒比荷蘭', 'Caribbean Netherlands', 'territory', 'resize', mkItem('🦩', '紅鶴之舞', 'boom', '#f472b6'), null, 'bonaire');
addEnt('PF', '法屬玻里尼西亞', 'French Polynesia', 'territory', 'teleport', mkItem('🌺', '大溪地花', 'triple', '#ef4444'), null, 'tahiti');
addEnt('NC', '新喀里多尼亞', 'New Caledonia', 'territory', 'shrink', mkItem('🐚', '潟湖浪花', 'trap', '#facc15'), null, 'new caledonia');
addEnt('RE', '留尼旺', 'Reunion', 'territory', 'resize', mkItem('🌋', '火山光芒', 'triple', '#f97316'), null, 'reunion');
addEnt('GP', '瓜德羅普', 'Guadeloupe', 'territory', 'teleport', mkItem('☀️', '金陽蔗糖', 'buff', '#facc15'), null, 'guadeloupe');
addEnt('MQ', '馬丁尼克', 'Martinique', 'territory', 'shrink', mkItem('🌴', '棕櫚微風', 'boom', '#16a34a'), null, 'martinique');
addEnt('GF', '法屬圭亞那', 'French Guiana', 'territory', 'resize', mkItem('🚀', '太空火箭', 'proj', '#ef4444'), null, 'french guiana');
addEnt('PM', '聖皮埃與密克隆', 'Saint Pierre', 'territory', 'teleport', mkItem('⛵', '北大西洋帆', 'boom', '#0ea5e9'), null, 'saint pierre');
addEnt('YT', '馬約特', 'Mayotte', 'territory', 'shrink', mkItem('🌊', '海馬守護', 'buff', '#2563eb'), null, 'mayotte');
addEnt('WF', '瓦利斯和富圖納', 'Wallis and Futuna', 'territory', 'resize', mkItem('✝️', '白十字風', 'triple', '#ef4444'), null, 'wallis futuna');
addEnt('TF', '法屬南部領地', 'French Southern Lands', 'territory', 'teleport', mkItem('🐧', '南極信天翁', 'buff', '#2563eb'), null, 'taaf');
addEnt('GL', '格陵蘭', 'Greenland', 'territory', 'shrink', mkItem('🧊', '極地浮冰', 'triple', '#bae6fd'), null, 'greenland');
addEnt('FO', '法羅群島', 'Faroe Islands', 'territory', 'resize', mkItem('🐑', '羊毛護盾', 'buff', '#38bdf8'), null, 'faroe');
addEnt('AX', '奧蘭群島', 'Aland Islands', 'territory', 'teleport', mkItem('⛵', '北歐帆船', 'boom', '#facc15'), null, 'aland');
addEnt('NF', '諾福克島', 'Norfolk Island', 'territory', 'shrink', mkItem('🌲', '南洋杉針', 'triple', '#15803d'), null, 'norfolk');
addEnt('CK', '庫克群島', 'Cook Islands', 'territory', 'resize', mkItem('⭐', '十五星環', 'triple', '#38bdf8'), null, 'cook islands');
addEnt('NU', '紐埃', 'Niue', 'territory', 'teleport', mkItem('🌟', '黃金星光', 'buff', '#facc15'), null, 'niue');
addEnt('TK', '托克勞', 'Tokelau', 'territory', 'shrink', mkItem('🛶', '獨木舟浪', 'boom', '#facc15'), null, 'tokelau');

// --- 3C. 台灣全部 22 縣市 ---
const TW_LIST = [
    ['TW-TPE', '台北市', 'Taipei', '#1d4ed8', '#ffffff', '台北', 'teleport', mkItem('🍜', '牛肉麵', 'triple', '#f59e0b'), '臺北 101'],
    ['TW-NWT', '新北市', 'New Taipei', '#0284c7', '#fef08a', '新北', 'shrink', mkItem('🏮', '天燈祈福', 'buff', '#ef4444'), '九份 淡水'],
    ['TW-TAO', '桃園市', 'Taoyuan', '#ec4899', '#ffffff', '桃園', 'teleport', mkItem('✈️', '機場衝鋒', 'buff', '#38bdf8'), '大溪豆干'],
    ['TW-TXG', '台中市', 'Taichung', '#f59e0b', '#1e293b', '台中', 'resize', mkItem('🥧', '太陽餅', 'boom', '#facc15'), '臺中 逢甲'],
    ['TW-TNN', '台南市', 'Tainan', '#dc2626', '#fef08a', '台南', 'shrink', mkItem('🥣', '虱目魚粥', 'buff', '#f59e0b'), '臺南 府城'],
    ['TW-KHH', '高雄市', 'Kaohsiung', '#0f766e', '#fef08a', '高雄', 'teleport', mkItem('🥤', '木瓜牛奶', 'triple', '#fb923c'), '愛河'],
    ['TW-KEE', '基隆市', 'Keelung', '#0369a1', '#ffffff', '基隆', 'resize', mkItem('🍤', '廟口天婦羅', 'triple', '#facc15'), '雨都'],
    ['TW-HSZ', '新竹市', 'Hsinchu City', '#2563eb', '#bae6fd', '竹市', 'teleport', mkItem('🍡', '三連貢丸', 'triple', '#fb923c'), '九降風'],
    ['TW-CYI', '嘉義市', 'Chiayi City', '#e11d48', '#ffffff', '嘉市', 'shrink', mkItem('🍗', '火雞肉飯', 'buff', '#f59e0b'), '噴水'],
    ['TW-HSQ', '新竹縣', 'Hsinchu County', '#15803d', '#fef08a', '竹縣', 'resize', mkItem('🍊', '客家柿餅', 'boom', '#f97316'), '竹北'],
    ['TW-MIA', '苗栗縣', 'Miaoli', '#9333ea', '#ffffff', '苗栗', 'teleport', mkItem('🍓', '大湖草莓', 'triple', '#f43f5e'), '三義'],
    ['TW-CHA', '彰化縣', 'Changhua', '#b45309', '#fef08a', '彰化', 'shrink', mkItem('🥟', '彰化肉圓', 'proj', '#f59e0b'), '八卦山'],
    ['TW-NAN', '南投縣', 'Nantou', '#166534', '#fde047', '南投', 'resize', mkItem('🍵', '日月潭紅茶', 'buff', '#22c55e'), '玉山'],
    ['TW-YUN', '雲林縣', 'Yunlin', '#15803d', '#ffffff', '雲林', 'teleport', mkItem('🧄', '古坑咖啡', 'buff', '#78350f'), '北港'],
    ['TW-CYQ', '嘉義縣', 'Chiayi County', '#0d9488', '#ffffff', '嘉縣', 'shrink', mkItem('🚂', '阿里山小火車', 'proj', '#ef4444'), '阿里山'],
    ['TW-PIF', '屏東縣', 'Pingtung', '#ea580c', '#fef08a', '屏東', 'resize', mkItem('🥭', '愛文芒果', 'triple', '#facc15'), '墾丁'],
    ['TW-ILA', '宜蘭縣', 'Yilan', '#0e7490', '#ffffff', '宜蘭', 'teleport', mkItem('🧅', '三星蔥餅', 'boom', '#22c55e'), '礁溪'],
    ['TW-HUA', '花蓮縣', 'Hualien', '#0f766e', '#fef08a', '花蓮', 'shrink', mkItem('🍡', '花蓮麻糬', 'trap', '#f472b6'), '太魯閣'],
    ['TW-TTT', '台東縣', 'Taitung', '#0284c7', '#fde047', '台東', 'resize', mkItem('🎈', '熱氣球升空', 'buff', '#f97316'), '臺東 釋迦'],
    ['TW-PEN', '澎湖縣', 'Penghu', '#0369a1', '#fbcfe8', '澎湖', 'teleport', mkItem('🍨', '仙人掌冰', 'triple', '#ec4899'), '雙心石滬'],
    ['TW-KIN', '金門縣', 'Kinmen', '#b91c1c', '#fde047', '金門', 'shrink', mkItem('🍶', '金門高粱', 'boom', '#facc15'), '風獅爺'],
    ['TW-LIE', '連江縣', 'Lienchiang', '#1e40af', '#7dd3fc', '馬祖', 'resize', mkItem('✨', '馬祖老酒', 'trap', '#38bdf8'), '藍眼淚 馬祖']
];
for (const [id, name, en, bg, fg, badge, q, e, ex] of TW_LIST) {
    addEnt(id, name, en, 'tw', q, e, { kind: 'tw', bg, fg, badge }, `台灣 ${ex}`);
}

// --- 3D. 日本全部 47 都道府縣 ---
const JP_PREFS = [
    ['JP-01','北海道','Hokkaido','#0b2d6f','#ef4444','北','札幌 拉麵'],
    ['JP-02','青森縣','Aomori','#ffffff','#007a3d','青','蘋果 睡魔'],
    ['JP-03','岩手縣','Iwate','#5e6b7c','#ffffff','岩',''],
    ['JP-04','宮城縣','Miyagi','#1a7a50','#ffffff','宮','仙台 牛舌'],
    ['JP-05','秋田縣','Akita','#8b1a2b','#ffffff','秋','秋田犬'],
    ['JP-06','山形縣','Yamagata','#1a5fb4','#ffffff','山','櫻桃'],
    ['JP-07','福島縣','Fukushima','#c9532b','#ffffff','福',''],
    ['JP-08','茨城縣','Ibaraki','#0f3f9e','#ffffff','茨','納豆'],
    ['JP-09','櫪木縣','Tochigi','#15753d','#facc15','櫪','宇都宮 餃子'],
    ['JP-10','群馬縣','Gunma','#5b2a86','#ffffff','群','草津'],
    ['JP-11','埼玉縣','Saitama','#ffffff','#d91f26','埼',''],
    ['JP-12','千葉縣','Chiba','#0097db','#facc15','千',''],
    ['JP-13','東京都','Tokyo','#4b186e','#ffffff','東','新宿 淺草 澀谷'],
    ['JP-14','神奈川縣','Kanagawa','#ffffff','#d91e2b','神','橫濱'],
    ['JP-15','新潟縣','Niigata','#d31e2b','#facc15','新','越光米'],
    ['JP-16','富山縣','Toyama','#ffffff','#0a7a4b','富',''],
    ['JP-17','石川縣','Ishikawa','#0080c6','#ffffff','石','金澤'],
    ['JP-18','福井縣','Fukui','#0d3878','#ffffff','福','恐龍'],
    ['JP-19','山梨縣','Yamanashi','#5b2369','#facc15','梨','富士山'],
    ['JP-20','長野縣','Nagano','#ea5504','#ffffff','長',''],
    ['JP-21','岐阜縣','Gifu','#ffffff','#008c45','岐','合掌村'],
    ['JP-22','靜岡縣','Shizuoka','#003f8c','#f58220','靜','抹茶 富士山'],
    ['JP-23','愛知縣','Aichi','#8c1826','#ffffff','愛','名古屋'],
    ['JP-24','三重縣','Mie','#1e7a48','#ffffff','三','伊勢'],
    ['JP-25','滋賀縣','Shiga','#0072bc','#ffffff','滋','琵琶湖'],
    ['JP-26','京都府','Kyoto','#661b5e','#facc15','京','清水寺 抹茶'],
    ['JP-27','大阪府','Osaka','#006bb6','#ffffff','阪','章魚燒 心齋橋'],
    ['JP-28','兵庫縣','Hyogo','#0083c5','#ffffff','兵','神戶牛'],
    ['JP-29','奈良縣','Nara','#ffffff','#8e1d2c','奈','梅花鹿'],
    ['JP-30','和歌山縣','Wakayama','#ffffff','#004986','和',''],
    ['JP-31','鳥取縣','Tottori','#003b8c','#ffffff','鳥','砂丘 柯南'],
    ['JP-32','島根縣','Shimane','#8c1d2c','#facc15','島','出雲'],
    ['JP-33','岡山縣','Okayama','#7e1f56','#facc15','岡','桃太郎'],
    ['JP-34','廣島縣','Hiroshima','#7b1c26','#ffffff','廣','廣島燒'],
    ['JP-35','山口縣','Yamaguchi','#8a4b21','#facc15','口',''],
    ['JP-36','德島縣','Tokushima','#003c8a','#facc15','德','阿波舞'],
    ['JP-37','香川縣','Kagawa','#1f6e43','#facc15','香','烏龍麵'],
    ['JP-38','愛媛縣','Ehime','#008d47','#f59e0b','媛','蜜柑'],
    ['JP-39','高知縣','Kochi','#7f1c2b','#ffffff','高',''],
    ['JP-40','福岡縣','Fukuoka','#005ead','#ffffff','福','博多 拉麵'],
    ['JP-41','佐賀縣','Saga','#006e54','#ffffff','佐',''],
    ['JP-42','長崎縣','Nagasaki','#ffffff','#005ca9','長','蛋糕'],
    ['JP-43','熊本縣','Kumamoto','#b21e2b','#ffffff','熊','熊本熊'],
    ['JP-44','大分縣','Oita','#ffffff','#d61f26','大','溫泉 別府'],
    ['JP-45','宮崎縣','Miyazaki','#167a44','#facc15','宮','芒果'],
    ['JP-46','鹿兒島縣','Kagoshima','#222222','#ef4444','鹿','櫻島'],
    ['JP-47','沖繩縣','Okinawa','#ffffff','#c8102e','沖','那霸 琉球']
];
const JP_ITEMS = [
    mkItem('🍜', '濃厚拉麵', 'triple', '#f59e0b'),
    mkItem('🍣', '握壽司盤', 'boom', '#ef4444'),
    mkItem('🍵', '宇治抹茶', 'buff', '#22c55e'),
    mkItem('🍡', '三色糰子', 'triple', '#f472b6'),
    mkItem('🪭', '和紙折扇', 'boom', '#fb7185'),
    mkItem('👹', '祭典面具', 'trap', '#dc2626'),
    mkItem('🐙', '章魚燒彈', 'triple', '#ea580c')
];
for (let i = 0; i < JP_PREFS.length; i++) {
    const [id, name, en, bg, fg, ch, ex] = JP_PREFS[i];
    addEnt(id, name, en, 'jp', Q_ORDER[i % 3], JP_ITEMS[i % JP_ITEMS.length], { kind: 'jp', bg, fg, ch, id }, `日本 都道府縣 japan ${ex}`);
}

// --- 3E. 韓國全部 17 特別市／廣域市／道 ---
const KR_PROVS = [
    ['KR-11','首爾特別市','Seoul','#ffffff','#e11d48','首爾','seoul'],
    ['KR-26','釜山廣域市','Busan','#ffffff','#0284c7','釜山','busan'],
    ['KR-27','大邱廣域市','Daegu','#ffffff','#2563eb','大邱','daegu'],
    ['KR-28','仁川廣域市','Incheon','#0369a1','#ffffff','仁川','incheon'],
    ['KR-29','光州廣域市','Gwangju','#ffffff','#16a34a','光州','gwangju'],
    ['KR-30','大田廣域市','Daejeon','#047857','#ffffff','大田','daejeon'],
    ['KR-31','蔚山廣域市','Ulsan','#0284c7','#facc15','蔚山','ulsan'],
    ['KR-50','世宗特別自治市','Sejong','#1e3a8a','#38bdf8','世宗','sejong'],
    ['KR-41','京畿道','Gyeonggi','#1d4ed8','#ffffff','京畿','gyeonggi'],
    ['KR-42','江原道','Gangwon','#15803d','#facc15','江原','gangwon'],
    ['KR-43','忠清北道','Chungbuk','#0e7490','#ffffff','忠北',''],
    ['KR-44','忠清南道','Chungnam','#0d9488','#fef08a','忠南',''],
    ['KR-45','全北特別自治道','Jeonbuk','#166534','#ffffff','全北',''],
    ['KR-46','全羅南道','Jeonnam','#15803d','#fde047','全南',''],
    ['KR-47','慶尚北道','Gyeongbuk','#b91c1c','#ffffff','慶北',''],
    ['KR-48','慶尚南道','Gyeongnam','#0369a1','#f43f5e','慶南',''],
    ['KR-49','濟州特別自治道','Jeju','#ffffff','#f97316','濟州','jeju 橘子']
];
const KR_ITEMS = [
    mkItem('🍗', '韓式炸雞', 'triple', '#ea580c'),
    mkItem('🍲', '石鍋拌飯', 'buff', '#dc2626'),
    mkItem('🌶️', '辣炒年糕', 'triple', '#ef4444'),
    mkItem('🥞', '海鮮煎餅', 'boom', '#f59e0b'),
    mkItem('🍊', '濟州漢拏峰', 'proj', '#f97316')
];
for (let i = 0; i < KR_PROVS.length; i++) {
    const [id, name, en, bg, fg, badge, ex] = KR_PROVS[i];
    addEnt(id, name, en, 'kr', Q_ORDER[i % 3], KR_ITEMS[i % KR_ITEMS.length], { kind: 'kr', bg, fg, badge }, `韓國 道 市 korea ${ex}`);
}

// --- 3F. 美國 50 州 ---
const US_STATES = [
    ['US-AL','阿拉巴馬','Alabama','saltire',['#fff','#b10021']],
    ['US-AK','阿拉斯加','Alaska','stars',['#0f204b','#facc15']],
    ['US-AZ','亞利桑那','Arizona','arizona',['#ce1126','#facc15','#f97316','#002868']],
    ['US-AR','阿肯色','Arkansas','diamond',['#bf0a30','#fff','#002868']],
    ['US-CA','加州','California','california',['#fff','#b71234','#15803d']],
    ['US-CO','科羅拉多','Colorado','colorado',['#002868','#fff','#bf0a30','#facc15']],
    ['US-CT','康乃狄克','Connecticut','badge',['#002868','#facc15','CT']],
    ['US-DE','德拉瓦','Delaware','diamond',['#64a79e','#fff','#d4af37']],
    ['US-FL','佛羅里達','Florida','saltire',['#fff','#d21034','#f59e0b']],
    ['US-GA','喬治亞州','Georgia','hstripe',['#bf0a30','#fff','#bf0a30']],
    ['US-HI','夏威夷','Hawaii','hawaii',['#012169','#fff','#c8102e']],
    ['US-ID','愛達荷','Idaho','badge',['#1e3a8a','#facc15','ID']],
    ['US-IL','伊利諾','Illinois','badge',['#fff','#dc2626','IL']],
    ['US-IN','印第安納','Indiana','stars',['#002868','#facc15']],
    ['US-IA','愛荷華','Iowa','vstripe',['#002868','#fff','#bf0a30']],
    ['US-KS','堪薩斯','Kansas','badge',['#002868','#facc15','KS']],
    ['US-KY','肯塔基','Kentucky','badge',['#002868','#fef08a','KY']],
    ['US-LA','路易斯安那','Louisiana','badge',['#1d4ed8','#fff','LA']],
    ['US-ME','緬因','Maine','badge',['#002868','#facc15','ME']],
    ['US-MD','馬里蘭','Maryland','maryland',['#facc15','#000','#fff','#dc2626']],
    ['US-MA','麻州','Massachusetts','badge',['#fff','#1e3a8a','MA']],
    ['US-MI','密西根','Michigan','badge',['#002868','#facc15','MI']],
    ['US-MN','明尼蘇達','Minnesota','minnesota',['#002d5d','#52c9e8']],
    ['US-MS','密西西比','Mississippi','vstripe',['#bf0a30','#002868','#bf0a30']],
    ['US-MO','密蘇里','Missouri','hstripe',['#bf0a30','#fff','#002868']],
    ['US-MT','蒙大拿','Montana','badge',['#1d4ed8','#fde047','MT']],
    ['US-NE','內布拉斯加','Nebraska','badge',['#002868','#facc15','NE']],
    ['US-NV','內華達','Nevada','badge',['#0038a8','#facc15','NV']],
    ['US-NH','新罕布夏','New Hampshire','badge',['#002868','#facc15','NH']],
    ['US-NJ','紐澤西','New Jersey','badge',['#facc15','#1e3a8a','NJ']],
    ['US-NM','新墨西哥','New Mexico','zia',['#ffd700','#bf0a30']],
    ['US-NY','紐約州','New York','badge',['#002868','#fff','NY']],
    ['US-NC','北卡羅來納','North Carolina','texas',['#002868','#bf0a30','#fff']],
    ['US-ND','北達科他','North Dakota','badge',['#002868','#facc15','ND']],
    ['US-OH','俄亥俄','Ohio','ohio',['#002868','#c8102e','#fff']],
    ['US-OK','奧克拉荷馬','Oklahoma','badge',['#0072ce','#fff','OK']],
    ['US-OR','奧勒岡','Oregon','badge',['#002868','#facc15','OR']],
    ['US-PA','賓州','Pennsylvania','badge',['#002868','#facc15','PA']],
    ['US-RI','羅德島','Rhode Island','badge',['#fff','#facc15','RI']],
    ['US-SC','南卡羅來納','South Carolina','badge',['#003366','#fff','SC']],
    ['US-SD','南達科他','South Dakota','badge',['#0072ce','#facc15','SD']],
    ['US-TN','田納西','Tennessee','tennessee',['#cc0000','#002d65','#fff']],
    ['US-TX','德州','Texas','texas',['#002868','#fff','#bf0a30']],
    ['US-UT','猶他','Utah','utah',['#071d49','#fff','#aa0200','#facc15']],
    ['US-VT','佛蒙特','Vermont','badge',['#15803d','#facc15','VT']],
    ['US-VA','維吉尼亞','Virginia','badge',['#002868','#fff','VA']],
    ['US-WA','華盛頓州','Washington','badge',['#008457','#facc15','WA']],
    ['US-WV','西維吉尼亞','West Virginia','border',['#fff','#002868','WV']],
    ['US-WI','威斯康辛','Wisconsin','badge',['#002868','#facc15','WI']],
    ['US-WY','懷俄明','Wyoming','border',['#002868','#bf0a30','WY']]
];
for (const [id, name, en, style, cols] of US_STATES) {
    addEnt(id, name, en, 'us', Q_ORDER[ENTITIES.length % 3], DEFAULT_ITEMS[ENTITIES.length % DEFAULT_ITEMS.length], { kind: 'us', style, cols }, '美國 usa state');
}

// --- 3G. 加拿大 13 省與領地 ---
const CA_PROVS = [
    ['CA-ON','安大略省','Ontario',{ style:'ensign', bg:'#c8102e', ec:'#facc15' },'多倫多 toronto'],
    ['CA-QC','魁北克省','Quebec',{ style:'quebec' },'蒙特婁 montreal'],
    ['CA-BC','卑詩省','British Columbia',{ style:'bc' },'溫哥華 vancouver'],
    ['CA-AB','亞伯達省','Alberta',{ style:'solid', bg:'#0d428a', fg:'#facc15', text:'AB' },'卡加利 calgary'],
    ['CA-SK','薩斯喀徹溫省','Saskatchewan',{ style:'h2', c1:'#006a44', c2:'#facc15', text:'SK', tc:'#006a44' },''],
    ['CA-MB','曼尼托巴省','Manitoba',{ style:'ensign', bg:'#c8102e', ec:'#15803d' },'溫尼伯'],
    ['CA-NS','新斯科舍省','Nova Scotia',{ style:'saltire', bg:'#ffffff', sc:'#005eb8', dot:'#facc15' },''],
    ['CA-NB','新布藍茲維省','New Brunswick',{ style:'h2', c1:'#facc15', c2:'#dc2626', text:'NB', tc:'#1e293b' },''],
    ['CA-NL','紐芬蘭與拉布拉多','Newfoundland and Labrador',{ style:'v3', c1:'#003f87', c2:'#ffffff', c3:'#d52b1e', text:'NL', tc:'#facc15' },''],
    ['CA-PE','愛德華王子島','Prince Edward Island',{ style:'h2', c1:'#dc2626', c2:'#15803d', text:'PE', tc:'#ffffff' },''],
    ['CA-YT','育空地區','Yukon',{ style:'v3', c1:'#008057', c2:'#ffffff', c3:'#0067a5', text:'YT', tc:'#dc2626' },''],
    ['CA-NT','西北領地','Northwest Territories',{ style:'v3', c1:'#0055a4', c2:'#ffffff', c3:'#0055a4', text:'NT', tc:'#1e3a8a' },''],
    ['CA-NU','努納福特','Nunavut',{ style:'nunavut' },'']
];
for (let i = 0; i < CA_PROVS.length; i++) {
    const [id, name, en, sub, ex] = CA_PROVS[i];
    const items = [mkItem('🍁', '楓糖煎餅', 'buff', '#f59e0b'), mkItem('🏒', '冰球爆射', 'proj', '#38bdf8'), mkItem('🍟', '起司薯條', 'triple', '#eab308')];
    addEnt(id, name, en, 'ca', Q_ORDER[i % 3], items[i % items.length], Object.assign({ kind: 'sub' }, sub), `加拿大 省 州 canada ${ex}`);
}

// --- 3H. 墨西哥 32 州 ---
const MX_STATES = [
    ['MX-CMX','墨西哥城','Mexico City','#ffffff','#15803d','CDMX'],
    ['MX-JAL','哈利斯科州','Jalisco','#0055a4','#facc15','JAL'],
    ['MX-NLE','新萊昂州','Nuevo Leon','#ffffff','#dc2626','NL'],
    ['MX-YUC','猶加敦州','Yucatan','#006847','#dc2626','YUC'],
    ['MX-ROO','金塔納羅奧州','Quintana Roo','#0284c7','#facc15','QROO'],
    ['MX-BCN','下加利福尼亞','Baja California','#ffffff','#1e3a8a','BCN'],
    ['MX-BCS','南下加利福尼亞','Baja California Sur','#ffffff','#0284c7','BCS'],
    ['MX-SON','索諾拉州','Sonora','#f59e0b','#15803d','SON'],
    ['MX-CHH','契瓦瓦州','Chihuahua','#ffffff','#78350f','CHH'],
    ['MX-SIN','錫那羅亞州','Sinaloa','#ffffff','#dc2626','SIN'],
    ['MX-GUA','瓜納華托州','Guanajuato','#facc15','#0284c7','GTO'],
    ['MX-PUE','普埃布拉州','Puebla','#ffffff','#1d4ed8','PUE'],
    ['MX-VER','韋拉克魯斯州','Veracruz','#ffffff','#15803d','VER'],
    ['MX-OAX','瓦哈卡州','Oaxaca','#15803d','#f59e0b','OAX'],
    ['MX-CHP','恰帕斯州','Chiapas','#dc2626','#0284c7','CHP'],
    ['MX-MIC','米卻肯州','Michoacan','#dc2626','#facc15','MIC'],
    ['MX-GRO','格雷羅州','Guerrero','#0ea5e9','#f59e0b','GRO'],
    ['MX-HID','伊達爾戈州','Hidalgo','#ffffff','#b91c1c','HID'],
    ['MX-MOR','莫雷洛斯州','Morelos','#ffffff','#16a34a','MOR'],
    ['MX-QUE','克雷塔羅州','Queretaro','#ffffff','#7c3aed','QRO'],
    ['MX-SLP','聖路易斯波托西','San Luis Potosi','#0284c7','#facc15','SLP'],
    ['MX-ZAC','薩卡特卡斯州','Zacatecas','#dc2626','#facc15','ZAC'],
    ['MX-DUR','杜蘭戈州','Durango','#ffffff','#1e3a8a','DUR'],
    ['MX-AGU','阿瓜斯卡連特斯','Aguascalientes','#0284c7','#f97316','AGU'],
    ['MX-COA','科阿韋拉州','Coahuila','#ffffff','#15803d','COA'],
    ['MX-TAM','塔毛利帕斯州','Tamaulipas','#ffffff','#f59e0b','TAM'],
    ['MX-TAB','塔巴斯科州','Tabasco','#ffffff','#16a34a','TAB'],
    ['MX-CAM','坎佩切州','Campeche','#facc15','#1e3a8a','CAM'],
    ['MX-NAY','納亞里特州','Nayarit','#15803d','#dc2626','NAY'],
    ['MX-COL','科利馬州','Colima','#ffffff','#0284c7','COL'],
    ['MX-TLA','特拉斯卡拉州','Tlaxcala','#dc2626','#ffffff','TLA'],
    ['MX-MEX','墨西哥州','State of Mexico','#15803d','#dc2626','MEX']
];
const MX_ITEMS = [mkItem('🌮', '脆皮塔可', 'triple', '#f59e0b'), mkItem('🌶️', '哈瓦那辣椒', 'triple', '#ef4444'), mkItem('🥑', '酪梨醬盾', 'buff', '#22c55e'), mkItem('🎸', '馬里亞奇音', 'trap', '#ec4899')];
for (let i = 0; i < MX_STATES.length; i++) {
    const [id, name, en, bg, fg, code] = MX_STATES[i];
    addEnt(id, name, en, 'mx', Q_ORDER[i % 3], MX_ITEMS[i % MX_ITEMS.length], { kind: 'sub', style: 'crest', bg, fg, text: code }, '墨西哥 州 mexico state');
}

// --- 3I. 巴西 27 州（含聯邦區） ---
const BR_STATES = [
    ['BR-SP','聖保羅州','Sao Paulo',{ style:'br_sp' }],
    ['BR-RJ','里約熱內盧州','Rio de Janeiro',{ style:'h2', c1:'#ffffff', c2:'#0ea5e9', text:'RJ', tc:'#1e3a8a' }],
    ['BR-DF','巴西聯邦區','Distrito Federal',{ style:'solid', bg:'#ffffff', fg:'#15803d', text:'DF' }],
    ['BR-MG','米納斯吉拉斯','Minas Gerais',{ style:'br_mg' }],
    ['BR-BA','巴伊亞州','Bahia',{ style:'br_ba' }],
    ['BR-PR','巴拉那州','Parana',{ style:'diag', c1:'#15803d', c2:'#15803d', band:'#ffffff', text:'PR', tc:'#1d4ed8' }],
    ['BR-RS','南大河州','Rio Grande do Sul',{ style:'diag3', c1:'#15803d', c2:'#dc2626', c3:'#facc15' }],
    ['BR-SC','聖卡塔琳娜','Santa Catarina',{ style:'h3', c1:'#dc2626', c2:'#ffffff', c3:'#dc2626', text:'SC', tc:'#15803d' }],
    ['BR-PE','伯南布哥州','Pernambuco',{ style:'br_pe' }],
    ['BR-CE','塞阿拉州','Ceara',{ style:'solid', bg:'#15803d', fg:'#facc15', text:'CE' }],
    ['BR-AM','亞馬遜州','Amazonas',{ style:'h3', c1:'#ffffff', c2:'#dc2626', c3:'#ffffff', text:'AM', tc:'#1e3a8a' }],
    ['BR-PA','帕拉州','Para',{ style:'diag', c1:'#dc2626', c2:'#dc2626', band:'#ffffff', text:'PA', tc:'#1e3a8a' }],
    ['BR-GO','戈亞斯州','Goias',{ style:'h2', c1:'#15803d', c2:'#facc15', text:'GO', tc:'#1e3a8a' }],
    ['BR-MA','馬拉尼昂州','Maranhao',{ style:'h3', c1:'#dc2626', c2:'#000000', c3:'#ffffff', text:'MA', tc:'#1e3a8a' }],
    ['BR-ES','聖埃斯皮里圖','Espirito Santo',{ style:'h3', c1:'#38bdf8', c2:'#ffffff', c3:'#f472b6', text:'ES', tc:'#1e3a8a' }],
    ['BR-PB','帕拉伊巴州','Paraiba',{ style:'v2', c1:'#000000', c2:'#dc2626', text:'PB', tc:'#ffffff' }],
    ['BR-RN','北大河州','Rio Grande do Norte',{ style:'h2', c1:'#15803d', c2:'#ffffff', text:'RN', tc:'#f59e0b' }],
    ['BR-MT','馬托格羅索','Mato Grosso',{ style:'solid', bg:'#1e3a8a', fg:'#facc15', text:'MT' }],
    ['BR-MS','南馬托格羅索','Mato Grosso do Sul',{ style:'diag', c1:'#15803d', c2:'#0284c7', band:'#ffffff', text:'MS', tc:'#facc15' }],
    ['BR-AL','阿拉戈斯州','Alagoas',{ style:'v3', c1:'#dc2626', c2:'#ffffff', c3:'#1d4ed8', text:'AL', tc:'#f59e0b' }],
    ['BR-PI','皮奧伊州','Piaui',{ style:'h2', c1:'#15803d', c2:'#facc15', text:'PI', tc:'#1e3a8a' }],
    ['BR-SE','塞爾希培州','Sergipe',{ style:'h2', c1:'#15803d', c2:'#facc15', text:'SE', tc:'#1e3a8a' }],
    ['BR-RO','朗多尼亞州','Rondonia',{ style:'diag', c1:'#1d4ed8', c2:'#15803d', band:'#facc15', text:'RO', tc:'#1e3a8a' }],
    ['BR-TO','托坎廷斯州','Tocantins',{ style:'diag', c1:'#1d4ed8', c2:'#facc15', band:'#ffffff', text:'TO', tc:'#f59e0b' }],
    ['BR-AC','阿克里州','Acre',{ style:'diag', c1:'#facc15', c2:'#15803d', band:'#facc15', text:'★', tc:'#dc2626' }],
    ['BR-AP','阿馬帕州','Amapa',{ style:'h3', c1:'#0284c7', c2:'#15803d', c3:'#facc15', text:'AP', tc:'#000000' }],
    ['BR-RR','羅賴馬州','Roraima',{ style:'diag', c1:'#0284c7', c2:'#15803d', band:'#ffffff', text:'RR', tc:'#facc15' }]
];
const BR_ITEMS = [mkItem('⚽', '森巴旋球', 'boom', '#22c55e'), mkItem('☕', '巴西咖啡', 'buff', '#78350f'), mkItem('🥁', '嘉年華鼓', 'trap', '#facc15')];
for (let i = 0; i < BR_STATES.length; i++) {
    const [id, name, en, sub] = BR_STATES[i];
    addEnt(id, name, en, 'br', Q_ORDER[i % 3], BR_ITEMS[i % BR_ITEMS.length], Object.assign({ kind: 'sub' }, sub), '巴西 州 brazil state');
}

// --- 3J. 德國 16 聯邦州 ---
const DE_STATES = [
    ['DE-BW','巴登-符騰堡','Baden-Wurttemberg',{ style:'h2', c1:'#000000', c2:'#facc15' },'斯圖加特'],
    ['DE-BY','巴伐利亞州','Bavaria',{ style:'de_by' },'慕尼黑 munich'],
    ['DE-BE','柏林州','Berlin',{ style:'h3', c1:'#dc2626', c2:'#ffffff', c3:'#dc2626', text:'BE', tc:'#000000' },'berlin'],
    ['DE-BB','布蘭登堡州','Brandenburg',{ style:'h2', c1:'#dc2626', c2:'#ffffff', text:'BB', tc:'#dc2626' },''],
    ['DE-HB','不來梅州','Bremen',{ style:'de_hb' },''],
    ['DE-HH','漢堡州','Hamburg',{ style:'de_hh' },'hamburg'],
    ['DE-HE','黑森州','Hesse',{ style:'h2', c1:'#dc2626', c2:'#ffffff' },'法蘭克福 frankfurt'],
    ['DE-MV','梅前州','Mecklenburg-Vorpommern',{ style:'h3', c1:'#0284c7', c2:'#facc15', c3:'#dc2626' },''],
    ['DE-NI','下薩克森州','Lower Saxony',{ style:'h3', c1:'#000000', c2:'#dc2626', c3:'#facc15', text:'NI', tc:'#ffffff' },'漢諾威'],
    ['DE-NW','北萊茵-威斯特法倫','NRW',{ style:'h3', c1:'#15803d', c2:'#ffffff', c3:'#dc2626' },'科隆 杜塞道夫'],
    ['DE-RP','萊茵蘭-普法茲','Rhineland-Palatinate',{ style:'h3', c1:'#000000', c2:'#dc2626', c3:'#facc15', text:'RP', tc:'#facc15' },''],
    ['DE-SL','薩爾蘭州','Saarland',{ style:'h3', c1:'#000000', c2:'#dc2626', c3:'#facc15', text:'SL', tc:'#ffffff' },''],
    ['DE-SN','薩克森州','Saxony',{ style:'h2', c1:'#ffffff', c2:'#15803d' },'德勒斯登 萊比錫'],
    ['DE-ST','薩克森-安哈特','Saxony-Anhalt',{ style:'h2', c1:'#facc15', c2:'#000000', text:'ST', tc:'#dc2626' },''],
    ['DE-SH','什勒斯維希-霍爾斯坦','Schleswig-Holstein',{ style:'h3', c1:'#0055a4', c2:'#ffffff', c3:'#dc2626' },''],
    ['DE-TH','圖林根州','Thuringia',{ style:'h2', c1:'#ffffff', c2:'#dc2626' },'']
];
const DE_ITEMS = [mkItem('🥨', '德國扭結餅', 'boom', '#f59e0b'), mkItem('🍺', '大麥啤酒泡', 'buff', '#facc15'), mkItem('🌭', '烤香腸三連', 'triple', '#dc2626')];
for (let i = 0; i < DE_STATES.length; i++) {
    const [id, name, en, sub, ex] = DE_STATES[i];
    addEnt(id, name, en, 'de', Q_ORDER[i % 3], DE_ITEMS[i % DE_ITEMS.length], Object.assign({ kind: 'sub' }, sub), `德國 州 聯邦州 germany ${ex}`);
}

// --- 3K. 奧地利 9 聯邦州 ---
const AT_STATES = [
    ['AT-1','布根蘭州','Burgenland',{ style:'h2', c1:'#dc2626', c2:'#facc15' },''],
    ['AT-2','克恩頓州','Carinthia',{ style:'h3', c1:'#facc15', c2:'#dc2626', c3:'#ffffff' },''],
    ['AT-3','下奧地利州','Lower Austria',{ style:'h2', c1:'#003f8c', c2:'#facc15' },''],
    ['AT-4','上奧地利州','Upper Austria',{ style:'h2', c1:'#ffffff', c2:'#dc2626' },'林茲'],
    ['AT-5','薩爾斯堡州','Salzburg',{ style:'h2', c1:'#dc2626', c2:'#ffffff', text:'SBG', tc:'#facc15' },'莫札特'],
    ['AT-6','施泰爾馬克州','Styria',{ style:'h2', c1:'#ffffff', c2:'#15803d', text:'ST', tc:'#15803d' },'格拉茨'],
    ['AT-7','蒂羅爾州','Tyrol',{ style:'h2', c1:'#ffffff', c2:'#dc2626', text:'T', tc:'#dc2626' },'因斯布魯克'],
    ['AT-8','福拉爾貝格州','Vorarlberg',{ style:'h2', c1:'#dc2626', c2:'#ffffff', text:'V', tc:'#dc2626' },''],
    ['AT-9','維也納州','Vienna',{ style:'h2', c1:'#dc2626', c2:'#ffffff', text:'W', tc:'#dc2626' },'vienna 維也納']
];
for (let i = 0; i < AT_STATES.length; i++) {
    const [id, name, en, sub, ex] = AT_STATES[i];
    addEnt(id, name, en, 'at', Q_ORDER[i % 3], mkItem('🎻', '愛樂弦音', 'trap', '#ef4444'), Object.assign({ kind: 'sub' }, sub), `奧地利 州 austria ${ex}`);
}

// --- 3L. 澳洲 8 州與領地 ---
const AU_STATES = [
    ['AU-NSW','新南威爾斯州','New South Wales','#012169','#facc15','NSW','雪梨 sydney'],
    ['AU-VIC','維多利亞州','Victoria','#012169','#38bdf8','VIC','墨爾本 melbourne'],
    ['AU-QLD','昆士蘭州','Queensland','#012169','#991b1b','QLD','布里斯本 brisbane'],
    ['AU-WA','西澳州','Western Australia','#012169','#111827','WA','伯斯 perth'],
    ['AU-SA','南澳州','South Australia','#012169','#f59e0b','SA','阿德雷德'],
    ['AU-TAS','塔斯馬尼亞州','Tasmania','#012169','#dc2626','TAS','荷巴特'],
    ['AU-ACT','澳洲首都領地','ACT','#002b7f','#facc15','ACT','坎培拉 canberra'],
    ['AU-NT','北領地','Northern Territory','#000000','#d97706','NT','達爾文']
];
for (let i = 0; i < AU_STATES.length; i++) {
    const [id, name, en, bg, accent, code, ex] = AU_STATES[i];
    const items = [mkItem('🪃', '無尾熊迴力', 'boom', '#f97316'), mkItem('🦘', '袋鼠跳躍', 'buff', '#f59e0b')];
    addEnt(id, name, en, 'au', Q_ORDER[i % 3], items[i % 2], { kind: 'sub', style: id === 'AU-NT' ? 'v2' : 'ensign', c1:'#000000', c2:'#c2410c', bg, ec: accent, text: code, tc:'#facc15' }, `澳洲 州 領地 australia ${ex}`);
}

// --- 3M. 馬來西亞 13 州與 3 聯邦直轄區 ---
const MY_STATES = [
    ['MY-KUL','吉隆坡','Kuala Lumpur',{ style:'my_kl' },'kuala lumpur kl 雙子塔'],
    ['MY-PJY','布城','Putrajaya',{ style:'v3', c1:'#0033a0', c2:'#facc15', c3:'#0033a0', text:'PJ', tc:'#dc2626' },''],
    ['MY-LBN','納閩','Labuan',{ style:'h3', c1:'#dc2626', c2:'#ffffff', c3:'#0033a0', text:'LB', tc:'#facc15' },''],
    ['MY-JHR','柔佛州','Johor',{ style:'solid', bg:'#002b7f', fg:'#dc2626', text:'JHR' },'新山'],
    ['MY-KDH','吉打州','Kedah',{ style:'solid', bg:'#dc2626', fg:'#facc15', text:'KDH' },'蘭卡威'],
    ['MY-KTN','吉蘭丹州','Kelantan',{ style:'solid', bg:'#dc2626', fg:'#ffffff', text:'KTN' },''],
    ['MY-MLK','馬六甲州','Melaka',{ style:'h2', c1:'#0033a0', c2:'#ffffff', text:'MLK', tc:'#dc2626' },''],
    ['MY-NSN','森美蘭州','Negeri Sembilan',{ style:'diag', c1:'#facc15', c2:'#000000', band:'#dc2626', text:'NS', tc:'#000000' },''],
    ['MY-PHG','彭亨州','Pahang',{ style:'h2', c1:'#ffffff', c2:'#000000' },''],
    ['MY-PNG','檳城州','Penang',{ style:'v3', c1:'#0ea5e9', c2:'#ffffff', c3:'#facc15', text:'PG', tc:'#15803d' },'penang'],
    ['MY-PRK','霹靂州','Perak',{ style:'h3', c1:'#ffffff', c2:'#facc15', c3:'#000000' },'怡保'],
    ['MY-PLS','玻璃市州','Perlis',{ style:'h2', c1:'#facc15', c2:'#0033a0' },''],
    ['MY-SBH','沙巴州','Sabah',{ style:'my_sbh' },'亞庇 神山'],
    ['MY-SWK','砂拉越州','Sarawak',{ style:'my_swk' },'古晉'],
    ['MY-SGR','雪蘭莪州','Selangor',{ style:'my_sgr' },''],
    ['MY-TRG','登嘉樓州','Terengganu',{ style:'solid', bg:'#000000', fg:'#ffffff', text:'TRG' },'']
];
const MY_ITEMS = [mkItem('🥥', '椰漿飯彈', 'triple', '#22c55e'), mkItem('🍜', '叻沙旋風', 'boom', '#ea580c'), mkItem('🥟', '沙嗲串', 'triple', '#f59e0b')];
for (let i = 0; i < MY_STATES.length; i++) {
    const [id, name, en, sub, ex] = MY_STATES[i];
    addEnt(id, name, en, 'my', Q_ORDER[i % 3], MY_ITEMS[i % MY_ITEMS.length], Object.assign({ kind: 'sub' }, sub), `馬來西亞 州 聯邦直轄區 malaysia ${ex}`);
}

// --- 3N. 中國 31 省級行政區 ---
const CN_PROVS = [
    ['CN-BJ','北京','Beijing','#dc2626','#facc15','京','烤鴨'],
    ['CN-TJ','天津','Tianjin','#0284c7','#fff','津','麻花'],
    ['CN-SH','上海','Shanghai','#1d4ed8','#fde047','滬','生煎'],
    ['CN-CQ','重慶','Chongqing','#b91c1c','#fde047','渝','火鍋'],
    ['CN-HE','河北','Hebei','#15803d','#fff','冀',''],
    ['CN-SX','山西','Shanxi','#92400e','#fef08a','晉','刀削麵'],
    ['CN-LN','遼寧','Liaoning','#1e40af','#fff','遼',''],
    ['CN-JL','吉林','Jilin','#0f766e','#fff','吉',''],
    ['CN-HL','黑龍江','Heilongjiang','#0369a1','#e0f2fe','黑','冰雕'],
    ['CN-JS','江蘇','Jiangsu','#047857','#fff','蘇',''],
    ['CN-ZJ','浙江','Zhejiang','#0284c7','#fff','浙','西湖'],
    ['CN-AH','安徽','Anhui','#3f6212','#fef08a','皖','黃山'],
    ['CN-FJ','福建','Fujian','#0d9488','#fff','閩','佛跳牆'],
    ['CN-JX','江西','Jiangxi','#166534','#fff','贛',''],
    ['CN-SD','山東','Shandong','#b45309','#fff','魯','煎餅'],
    ['CN-HA','河南','Henan','#c2410c','#fef08a','豫',''],
    ['CN-HB','湖北','Hubei','#1d4ed8','#fff','鄂','熱乾麵'],
    ['CN-HN','湖南','Hunan','#dc2626','#fff','湘','剁椒'],
    ['CN-GD','廣東','Guangdong','#ea580c','#fef08a','粵','早茶'],
    ['CN-HI','海南','Hainan','#06b6d4','#fef08a','瓊','椰子'],
    ['CN-SC','四川','Sichuan','#dc2626','#fde047','川','熊貓'],
    ['CN-GZ','貴州','Guizhou','#0f766e','#fff','貴',''],
    ['CN-YN','雲南','Yunnan','#15803d','#fde047','雲','米線'],
    ['CN-SN','陝西','Shaanxi','#991b1b','#fde047','陝','肉夾饃'],
    ['CN-GS','甘肅','Gansu','#b45309','#fff','甘','蘭州麵'],
    ['CN-QH','青海','Qinghai','#0284c7','#fff','青',''],
    ['CN-NM','內蒙古','Inner Mongolia','#15803d','#facc15','蒙','草原'],
    ['CN-GX','廣西','Guangxi','#0d9488','#fef08a','桂','螺螄粉'],
    ['CN-XZ','西藏','Tibet','#7c2d12','#fde047','藏','布達拉'],
    ['CN-NX','寧夏','Ningxia','#047857','#fde047','寧','枸杞'],
    ['CN-XJ','新疆','Xinjiang','#0284c7','#fde047','新','烤串']
];
for (const [id, name, en, bg, fg, badge, ex] of CN_PROVS) {
    addEnt(id, name, en, 'cn', Q_ORDER[ENTITIES.length % 3], DEFAULT_ITEMS[ENTITIES.length % DEFAULT_ITEMS.length], { kind: 'badge', bg, fg, badge }, `中國 省 china ${ex}`);
}

// --- 3O. 俄羅斯 47 聯邦主體（含猶太自治州彩虹旗） ---
const RU_SUBS = [
    ['RU-MOW','莫斯科','Moscow','#dc2626','#facc15'],
    ['RU-SPE','聖彼得堡','St Petersburg','#b91c1c','#0284c7'],
    ['RU-YEV','猶太自治州','Jewish Autonomous Oblast','rainbow',''],
    ['RU-TA','韃靼斯坦','Tatarstan','#16a34a','#dc2626'],
    ['RU-BA','巴什科爾托斯坦','Bashkortostan','#0284c7','#16a34a'],
    ['RU-CE','車臣','Chechnya','#15803d','#dc2626'],
    ['RU-SA','薩哈(雅庫特)','Sakha','#0284c7','#dc2626'],
    ['RU-DA','達吉斯坦','Dagestan','#16a34a','#dc2626'],
    ['RU-BU','布里亞特','Buryatia','#0284c7','#facc15'],
    ['RU-TY','圖瓦','Tuva','#0284c7','#facc15'],
    ['RU-KA','卡累利阿','Karelia','#dc2626','#16a34a'],
    ['RU-KO','科米','Komi','#0284c7','#16a34a'],
    ['RU-ME','馬里埃爾','Mari El','#0284c7','#dc2626'],
    ['RU-MO','莫爾多維亞','Mordovia','#dc2626','#0284c7'],
    ['RU-UD','烏德穆爾特','Udmurtia','#000','#dc2626'],
    ['RU-CU','楚瓦什','Chuvashia','#facc15','#991b1b'],
    ['RU-AD','阿迪格','Adygea','#15803d','#facc15'],
    ['RU-AL','阿爾泰共和國','Altai Republic','#0284c7','#fff'],
    ['RU-KL','卡爾梅克','Kalmykia','#facc15','#0284c7'],
    ['RU-KK','哈卡斯','Khakassia','#16a34a','#dc2626'],
    ['RU-IN','印古什','Ingushetia','#fff','#16a34a'],
    ['RU-KB','卡巴爾達','Kabardino-Balkaria','#0284c7','#16a34a'],
    ['RU-KC','卡拉恰伊','Karachay-Cherkessia','#0284c7','#dc2626'],
    ['RU-SE','北奧塞梯','North Ossetia','#dc2626','#facc15'],
    ['RU-KDA','克拉斯諾達爾','Krasnodar','#0284c7','#ec4899'],
    ['RU-KYA','克拉斯諾亞爾斯克','Krasnoyarsk','#dc2626','#facc15'],
    ['RU-PRI','濱海邊疆區','Primorsky','#0284c7','#dc2626'],
    ['RU-KHA','哈巴羅夫斯克','Khabarovsk','#16a34a','#0284c7'],
    ['RU-KAM','堪察加','Kamchatka','#0284c7','#fff'],
    ['RU-SAK','薩哈林(庫頁島)','Sakhalin','#0e7490','#fff'],
    ['RU-CHU','楚科奇','Chukotka','#0284c7','#dc2626'],
    ['RU-YAN','亞馬爾','Yamalia','#0284c7','#dc2626'],
    ['RU-KHM','漢特-曼西','Khantia','#0284c7','#16a34a'],
    ['RU-NEN','涅涅茨','Nenets','#0284c7','#16a34a'],
    ['RU-SVE','斯維爾德洛夫斯克','Sverdlovsk','#16a34a','#fff'],
    ['RU-NVS','新西伯利亞','Novosibirsk','#0284c7','#16a34a'],
    ['RU-TOM','托木斯克','Tomsk','#16a34a','#fff'],
    ['RU-OMS','鄂木斯克','Omsk','#dc2626','#0284c7'],
    ['RU-IRK','伊爾庫茨克','Irkutsk','#0284c7','#fff'],
    ['RU-ZAB','外貝加爾','Zabaykalsky','#facc15','#dc2626'],
    ['RU-AMU','阿穆爾','Amur','#dc2626','#0284c7'],
    ['RU-MAG','馬加丹','Magadan','#dc2626','#0284c7'],
    ['RU-MUR','莫曼斯克','Murmansk','#0284c7','#dc2626'],
    ['RU-ARK','阿爾漢格爾斯克','Arkhangelsk','#fff','#0284c7'],
    ['RU-VLG','沃洛格達','Vologda','#fff','#dc2626'],
    ['RU-KGD','加里寧格勒','Kaliningrad','#dc2626','#facc15'],
    ['RU-ROS','羅斯托夫','Rostov','#0284c7','#dc2626']
];
for (const [id, name, en, c1, c2] of RU_SUBS) {
    const fd = c1 === 'rainbow' ? { kind: 'ru', style: 'rainbow' } : { kind: 'ru', c1, c2 };
    addEnt(id, name, en, 'ru', Q_ORDER[ENTITIES.length % 3], DEFAULT_ITEMS[ENTITIES.length % DEFAULT_ITEMS.length], fd, '俄羅斯 州 russia');
}

// --- 3P. 印度 36 行政區（28 邦 + 8 聯邦屬地） ---
const IN_STATES = [
    ['IN-DL','德里','Delhi','#dc2626','#facc15','德里','新德里'],
    ['IN-MH','馬哈拉施特拉邦','Maharashtra','#f97316','#fff','孟買','孟買'],
    ['IN-WB','西孟加拉邦','West Bengal','#0284c7','#fff','西孟','加爾各答 大吉嶺紅茶'],
    ['IN-UP','北方邦','Uttar Pradesh','#ea580c','#fef08a','北方','泰姬瑪哈陵'],
    ['IN-RJ','拉賈斯坦邦','Rajasthan','#ec4899','#fef08a','拉賈','齋浦爾'],
    ['IN-PB','旁遮普邦','Punjab','#f59e0b','#1e3a8a','旁遮','坦都里'],
    ['IN-GJ','古吉拉特邦','Gujarat','#dc2626','#fff','古吉',''],
    ['IN-KA','卡納塔克邦','Karnataka','#facc15','#dc2626','卡邦','邦加羅爾'],
    ['IN-TN','坦米爾納德邦','Tamil Nadu','#991b1b','#fef08a','坦米','清奈'],
    ['IN-KL','喀拉拉邦','Kerala','#15803d','#fde047','喀拉',''],
    ['IN-TG','泰倫加納邦','Telangana','#ec4899','#fff','泰邦','海德拉巴'],
    ['IN-AP','安得拉邦','Andhra Pradesh','#0284c7','#fde047','安得',''],
    ['IN-GA','果阿邦','Goa','#06b6d4','#fde047','果阿',''],
    ['IN-MP','中央邦','Madhya Pradesh','#b45309','#fff','中央',''],
    ['IN-BR','比哈爾邦','Bihar','#166534','#fff','比哈',''],
    ['IN-HR','哈里亞納邦','Haryana','#1d4ed8','#fff','哈邦',''],
    ['IN-HP','喜馬偕爾邦','Himachal Pradesh','#0369a1','#e0f2fe','喜邦',''],
    ['IN-UK','北阿坎德邦','Uttarakhand','#15803d','#fff','北阿',''],
    ['IN-JH','賈坎德邦','Jharkhand','#047857','#fde047','賈邦',''],
    ['IN-CT','恰蒂斯加爾邦','Chhattisgarh','#1e40af','#fef08a','恰邦',''],
    ['IN-OR','奧里薩邦','Odisha','#c2410c','#fff','奧邦',''],
    ['IN-AS','阿薩姆邦','Assam','#166534','#fde047','阿薩','紅茶'],
    ['IN-SK','錫金邦','Sikkim','#b91c1c','#fef08a','錫金','轉經筒'],
    ['IN-AR','阿魯納恰爾邦','Arunachal Pradesh','#0f766e','#fff','阿魯',''],
    ['IN-MN','曼尼普爾邦','Manipur','#7c3aed','#fff','曼邦',''],
    ['IN-ML','梅加拉亞邦','Meghalaya','#0d9488','#fff','梅邦',''],
    ['IN-MZ','米佐拉姆邦','Mizoram','#2563eb','#fff','米邦',''],
    ['IN-NL','那加蘭邦','Nagaland','#dc2626','#000','那加',''],
    ['IN-TR','特里普拉邦','Tripura','#f59e0b','#1e293b','特邦',''],
    ['IN-JK','查謨-克什米爾','Jammu and Kashmir','#dc2626','#fff','克什',''],
    ['IN-LA','拉達克','Ladakh','#0284c7','#facc15','拉達','轉經筒'],
    ['IN-CH','昌迪加爾','Chandigarh','#475569','#fff','昌迪',''],
    ['IN-PY','本地治里','Puducherry','#0e7490','#fff','本地',''],
    ['IN-AN','安達曼-尼科巴','Andaman and Nicobar','#0369a1','#7dd3fc','安達',''],
    ['IN-LD','拉克沙群島','Lakshadweep','#06b6d4','#fff','拉克',''],
    ['IN-DN','達德拉-達曼-第烏','Dadra Daman Diu','#f97316','#fff','達曼','']
];
const IN_ITEMS = [
    mkItem('🍵', '大吉嶺紅茶', 'buff', '#16a34a'),
    mkItem('🥙', '坦都里烤餅', 'boom', '#f97316'),
    mkItem('🍛', '瑪薩拉咖哩', 'triple', '#ea580c'),
    mkItem('🫓', '印度飛餅', 'boom', '#f59e0b'),
    mkItem('🪁', '風箏飛輪', 'proj', '#ec4899'),
    mkItem('🎡', '轉經筒飛盤', 'trap', '#facc15'),
    mkItem('🎞️', '寶萊塢膠捲', 'triple', '#a855f7')
];
for (let i = 0; i < IN_STATES.length; i++) {
    const [id, name, en, bg, fg, badge, ex] = IN_STATES[i];
    addEnt(id, name, en, 'in', Q_ORDER[i % 3], IN_ITEMS[i % IN_ITEMS.length], { kind: 'badge', bg, fg, badge }, `印度 邦 省 india ${ex}`);
}

// --- 3Q. 瑞士 26 州（Cantons） ---
const CH_CANTONS = [
    ['CH-ZH','蘇黎世州','Zurich',{ style:'split_diag', c1:'#ffffff', c2:'#006ab3' },'zurich 蘇黎世'],
    ['CH-BE','伯恩州','Bern',{ style:'ch_be' },'bern 伯恩'],
    ['CH-LU','琉森州','Lucerne',{ style:'h2', c1:'#ffffff', c2:'#006ab3' },'luzern 琉森 盧森'],
    ['CH-UR','烏里州','Uri',{ style:'solid', bg:'#facc15', fg:'#111827', text:'UR' },''],
    ['CH-SZ','施維茨州','Schwyz',{ style:'ch_sz' },''],
    ['CH-OW','上瓦爾登州','Obwalden',{ style:'h2', c1:'#dc2626', c2:'#ffffff' },''],
    ['CH-NW','下瓦爾登州','Nidwalden',{ style:'solid', bg:'#dc2626', fg:'#ffffff', text:'NW' },''],
    ['CH-GL','格拉魯斯州','Glarus',{ style:'solid', bg:'#dc2626', fg:'#fde047', text:'GL' },''],
    ['CH-ZG','楚格州','Zug',{ style:'h3', c1:'#ffffff', c2:'#006ab3', c3:'#ffffff' },''],
    ['CH-FR','弗里堡州','Fribourg',{ style:'h2', c1:'#111827', c2:'#ffffff' },''],
    ['CH-SO','索洛圖恩州','Solothurn',{ style:'h2', c1:'#dc2626', c2:'#ffffff' },''],
    ['CH-BS','巴塞爾城市州','Basel-Stadt',{ style:'solid', bg:'#ffffff', fg:'#111827', text:'BS' },'basel 巴塞爾'],
    ['CH-BL','巴塞爾鄉村州','Basel-Landschaft',{ style:'solid', bg:'#ffffff', fg:'#dc2626', text:'BL' },'basel'],
    ['CH-SH','沙夫豪森州','Schaffhausen',{ style:'solid', bg:'#facc15', fg:'#111827', text:'SH' },''],
    ['CH-AR','外阿彭策爾州','Appenzell Ausserrhoden',{ style:'crest', bg:'#ffffff', fg:'#111827', text:'AR' },''],
    ['CH-AI','內阿彭策爾州','Appenzell Innerrhoden',{ style:'crest', bg:'#ffffff', fg:'#111827', text:'AI' },''],
    ['CH-SG','聖加侖州','St. Gallen',{ style:'solid', bg:'#15803d', fg:'#ffffff', text:'SG' },''],
    ['CH-GR','格勞賓登州','Graubunden',{ style:'ch_gr' },'聖莫里茨'],
    ['CH-AG','阿爾高州','Aargau',{ style:'v2', c1:'#111827', c2:'#006ab3' },''],
    ['CH-TG','圖爾高州','Thurgau',{ style:'split_diag', c1:'#15803d', c2:'#ffffff' },''],
    ['CH-TI','提契諾州','Ticino',{ style:'h2', c1:'#dc2626', c2:'#006ab3' },'盧加諾'],
    ['CH-VD','沃州','Vaud',{ style:'h2', c1:'#ffffff', c2:'#15803d', text:'VD', tc:'#111827' },'洛桑 lausanne'],
    ['CH-VS','瓦萊州','Valais',{ style:'ch_vs' },'采爾馬特 馬特洪峰'],
    ['CH-NE','納沙泰爾州','Neuchatel',{ style:'v3', c1:'#15803d', c2:'#ffffff', c3:'#dc2626' },''],
    ['CH-GE','日內瓦州','Geneva',{ style:'v2', c1:'#facc15', c2:'#dc2626', text:'GE', tc:'#111827' },'geneva 日內瓦'],
    ['CH-JU','汝拉州','Jura',{ style:'ch_ju' },'']
];
const CH_ITEMS = [
    mkItem('🧀', '起司火鍋', 'trap', '#facc15'),
    mkItem('🔪', '瑞士軍刀', 'boom', '#ef4444'),
    mkItem('🍫', '阿爾卑斯巧克', 'buff', '#78350f'),
    mkItem('⌚', '精密懷錶', 'proj', '#cbd5e1')
];
for (let i = 0; i < CH_CANTONS.length; i++) {
    const [id, name, en, sub, ex] = CH_CANTONS[i];
    addEnt(id, name, en, 'ch', Q_ORDER[i % 3], CH_ITEMS[i % CH_ITEMS.length], Object.assign({ kind: 'sub' }, sub), `瑞士 州 canton switzerland ${ex}`);
}

// --- 3R. 西班牙 19 自治區／自治市（Autonomous Communities & Cities） ---
const ES_COMMS = [
    ['ES-AN','安達盧西亞','Andalusia',{ style:'h3', c1:'#007a3d', c2:'#ffffff', c3:'#007a3d', text:'AN', tc:'#f59e0b' },'塞維亞 格拉納達'],
    ['ES-AR','亞拉岡','Aragon',{ style:'es_cat', shield:true },'薩拉戈薩'],
    ['ES-AS','阿斯圖里亞斯','Asturias',{ style:'solid', bg:'#0066cc', fg:'#facc15', text:'AS' },''],
    ['ES-IB','巴利阿里群島','Balearic Islands',{ style:'es_cat', canton:true },'馬略卡'],
    ['ES-CN','加那利群島','Canary Islands',{ style:'v3', c1:'#ffffff', c2:'#0055a4', c3:'#facc15' },''],
    ['ES-CB','坎塔布里亞','Cantabria',{ style:'h2', c1:'#ffffff', c2:'#dc2626', text:'CB', tc:'#f59e0b' },''],
    ['ES-CM','卡斯提亞-拉曼查','Castilla-La Mancha',{ style:'v2', c1:'#991b1b', c2:'#ffffff', text:'CM', tc:'#facc15' },'托雷多'],
    ['ES-CL','卡斯提亞-雷昂','Castile and Leon',{ style:'quad', c1:'#991b1b', c2:'#ffffff', c3:'#ffffff', c4:'#991b1b', text:'CL', tc:'#facc15' },''],
    ['ES-CT','加泰隆尼亞','Catalonia',{ style:'es_cat' },'巴塞隆納 barcelona'],
    ['ES-EX','埃斯特雷馬杜拉','Extremadura',{ style:'h3', c1:'#007a3d', c2:'#ffffff', c3:'#111827' },''],
    ['ES-GA','加利西亞','Galicia',{ style:'es_ga' },'聖地牙哥'],
    ['ES-MD','馬德里自治區','Madrid',{ style:'es_md' },'madrid 馬德里'],
    ['ES-MC','莫夕亞','Murcia',{ style:'solid', bg:'#991b1b', fg:'#facc15', text:'MC' },''],
    ['ES-NC','納瓦拉','Navarre',{ style:'solid', bg:'#dc2626', fg:'#facc15', text:'NC' },'奔牛節'],
    ['ES-PV','巴斯克自治區','Basque Country',{ style:'es_pv' },'畢爾包 bilbao'],
    ['ES-RI','拉里奧哈','La Rioja',{ style:'hstripes', cols:['#dc2626','#ffffff','#15803d','#facc15'] },'紅酒'],
    ['ES-VC','瓦倫西亞','Valencia',{ style:'es_cat', hoist:true },'valencia 瓦倫西亞'],
    ['ES-CE','休達','Ceuta',{ style:'quad', c1:'#111827', c2:'#ffffff', c3:'#ffffff', c4:'#111827', text:'CE', tc:'#dc2626' },''],
    ['ES-ML','梅利利亞','Melilla',{ style:'solid', bg:'#0284c7', fg:'#facc15', text:'ML' },'']
];
const ES_ITEMS = [
    mkItem('🥘', '海鮮燉飯', 'trap', '#f97316'),
    mkItem('🥨', '吉拿棒彈', 'triple', '#f59e0b'),
    mkItem('🪭', '佛朗明哥扇', 'boom', '#dc2626'),
    mkItem('🍅', '番茄節飛彈', 'triple', '#ef4444'),
    mkItem('🧣', '鬥牛披風', 'buff', '#b91c1c')
];
for (let i = 0; i < ES_COMMS.length; i++) {
    const [id, name, en, sub, ex] = ES_COMMS[i];
    addEnt(id, name, en, 'es', Q_ORDER[i % 3], ES_ITEMS[i % ES_ITEMS.length], Object.assign({ kind: 'sub' }, sub), `西班牙 州 自治區 spain ${ex}`);
}

// --- 3S. 阿根廷 24 省／自治市（Provinces & CABA） ---
const AR_PROVS = [
    ['AR-C','布宜諾斯艾利斯市','Buenos Aires City',{ style:'crest', bg:'#ffffff', fg:'#f59e0b', text:'CABA' },'caba 首都'],
    ['AR-B','布宜諾斯艾利斯省','Buenos Aires Province',{ style:'h2', c1:'#0284c7', c2:'#15803d', text:'BA', tc:'#facc15' },'拉普拉塔'],
    ['AR-K','卡塔馬卡省','Catamarca',{ style:'h3', c1:'#38bdf8', c2:'#ffffff', c3:'#dc2626', sun:true },''],
    ['AR-H','查科省','Chaco',{ style:'v3', c1:'#15803d', c2:'#ffffff', c3:'#0284c7', text:'CH', tc:'#f59e0b' },''],
    ['AR-U','丘布特省','Chubut',{ style:'h3', c1:'#0284c7', c2:'#facc15', c3:'#0284c7', sun:true },''],
    ['AR-X','科爾多瓦省','Cordoba',{ style:'v3', c1:'#dc2626', c2:'#ffffff', c3:'#0284c7', sun:true },'cordoba'],
    ['AR-W','科連特斯省','Corrientes',{ style:'h3', c1:'#38bdf8', c2:'#ffffff', c3:'#38bdf8', text:'CT', tc:'#1e3a8a' },''],
    ['AR-E','恩特雷里奧斯省','Entre Rios',{ style:'diag', c1:'#38bdf8', c2:'#ffffff', band:'#dc2626' },''],
    ['AR-P','福莫薩省','Formosa',{ style:'h3', c1:'#38bdf8', c2:'#ffffff', c3:'#38bdf8', text:'FM', tc:'#0284c7' },''],
    ['AR-Y','胡胡伊省','Jujuy',{ style:'crest', bg:'#ffffff', fg:'#d97706', text:'JU' },''],
    ['AR-L','拉潘帕省','La Pampa',{ style:'h3', c1:'#0284c7', c2:'#ffffff', c3:'#0284c7', text:'LP', tc:'#f59e0b' },''],
    ['AR-F','拉里奧哈省','La Rioja AR',{ style:'diag', c1:'#ffffff', c2:'#0284c7', band:'#dc2626' },''],
    ['AR-M','門多薩省','Mendoza',{ style:'v2', c1:'#ffffff', c2:'#0284c7', text:'MZ', tc:'#f59e0b' },'紅酒 mendoza'],
    ['AR-N','米西奧內斯省','Misiones',{ style:'h3', c1:'#dc2626', c2:'#0033a0', c3:'#ffffff' },'伊瓜蘇瀑布'],
    ['AR-Q','內烏肯省','Neuquen',{ style:'v3', c1:'#0284c7', c2:'#ffffff', c3:'#0284c7', text:'NQ', tc:'#facc15' },''],
    ['AR-R','里奧內格羅省','Rio Negro',{ style:'h3', c1:'#0033a0', c2:'#ffffff', c3:'#15803d' },''],
    ['AR-A','薩爾塔省','Salta',{ style:'solid', bg:'#991b1b', fg:'#111827', text:'SA' },''],
    ['AR-J','聖胡安省','San Juan',{ style:'h3', c1:'#38bdf8', c2:'#ffffff', c3:'#38bdf8', sun:true },''],
    ['AR-D','聖路易斯省','San Luis',{ style:'crest', bg:'#ffffff', fg:'#0284c7', text:'SL' },''],
    ['AR-Z','聖克魯斯省','Santa Cruz',{ style:'h3', c1:'#38bdf8', c2:'#facc15', c3:'#0033a0', sun:true },'冰川'],
    ['AR-S','聖大菲省','Santa Fe',{ style:'v3', c1:'#dc2626', c2:'#ffffff', c3:'#0284c7', text:'SF', tc:'#facc15' },'羅薩里奧'],
    ['AR-G','聖地亞哥-德爾埃斯特羅','Santiago del Estero',{ style:'ar_se' },''],
    ['AR-V','火地島省','Tierra del Fuego',{ style:'ar_tdf' },'烏斯懷亞 世界盡頭'],
    ['AR-T','圖庫曼省','Tucuman',{ style:'h3', c1:'#38bdf8', c2:'#ffffff', c3:'#38bdf8', sun:true },'']
];
const AR_ITEMS = [
    mkItem('⚽', '探戈旋球', 'boom', '#38bdf8'),
    mkItem('🥩', '炭火烤肉', 'buff', '#b91c1c'),
    mkItem('🧉', '馬黛茶壺', 'buff', '#16a34a'),
    mkItem('🥟', '阿根廷肉餃', 'triple', '#f59e0b')
];
for (let i = 0; i < AR_PROVS.length; i++) {
    const [id, name, en, sub, ex] = AR_PROVS[i];
    addEnt(id, name, en, 'ar', Q_ORDER[i % 3], AR_ITEMS[i % AR_ITEMS.length], Object.assign({ kind: 'sub' }, sub), `阿根廷 州 省 argentina ${ex}`);
}

// --- 3T. 歷史帝國與經典時代國家（12 顆） ---
addEnt('HIST-USSR',   '蘇聯',         'Soviet Union',      'history', 'shrink',   mkItem('🔨', '鐮刀鐵鎚', 'boom',   '#ef4444', '赤色迴旋雙擊'), null, '蘇聯 蘇維埃 ussr cccp soviet');
addEnt('HIST-DE-EMP', '德國帝國',     'German Empire',     'history', 'shrink',   mkItem('🪖', '尖頂鋼盔', 'buff',   '#facc15', '鐵血護盾衝鋒'), null, '德意志帝國 普魯士 german empire');
addEnt('HIST-YU',     '南斯拉夫',     'Yugoslavia',        'history', 'resize',   mkItem('⭐', '紅星軍號', 'trap',   '#dc2626', '團結減速音浪'), null, '南斯拉夫 yugoslavia sfry');
addEnt('HIST-MN-EMP', '蒙古帝國',     'Mongol Empire',     'history', 'teleport', mkItem('🐎', '蒙古騎射', 'triple', '#facc15', '三連騎兵快箭'), null, '大蒙古國 成吉思汗 mongol empire');
addEnt('HIST-ES-EMP', '西班牙帝國',   'Spanish Empire',    'history', 'resize',   mkItem('⛵', '無敵艦隊', 'triple', '#dc2626', '三連艦砲轟擊'), null, '勃艮第十字 spanish empire');
addEnt('HIST-PT-EMP', '葡萄牙帝國',   'Portuguese Empire', 'history', 'teleport', mkItem('🧭', '渾天儀',   'boom',   '#2563eb', '航海星盤折返'), null, '葡萄牙王國 portuguese empire');
addEnt('HIST-IT-EMP', '義大利帝國',   'Italian Empire',    'history', 'resize',   mkItem('👑', '薩伏依冠', 'buff',   '#16a34a', '王室加冕護盾'), null, '意大利帝國 義大利帝國 意大利王國 義大利王國 italy empire');
addEnt('HIST-AH',     '奧地利-匈牙利','Austria-Hungary',   'history', 'shrink',   mkItem('🎻', '雙鷹圓舞', 'trap',   '#f59e0b', '宮廷旋律領域'), null, '奧匈帝國 奧地利匈牙利 austro-hungarian');
addEnt('HIST-FR-EMP', '法國帝國',     'French Empire',     'history', 'teleport', mkItem('🦅', '帝國金鷹', 'boom',   '#facc15', '拿破崙軍旗折返'), null, '法蘭西帝國 拿破崙 french empire napoleon');
addEnt('HIST-BE-EMP', '比利時帝國',   'Belgian Empire',    'history', 'shrink',   mkItem('🦁', '王室金獅', 'proj',   '#facc15', '猛獅直線衝撞'), null, '比利時王國 belgian empire');
addEnt('HIST-NL-EMP', '荷蘭帝國',     'Dutch Empire',      'history', 'teleport', mkItem('🚢', '東印度帆', 'boom',   '#f97316', '橘白商船迴旋'), null, '荷蘭帝國 親王旗 voc dutch empire');
addEnt('HIST-GB-EMP', '英國帝國',     'British Empire',    'history', 'shrink',   mkItem('🌍', '日不落盾', 'buff',   '#dc2626', '皇家海軍護盾'), null, '大英帝國 british empire');

// ENTITY_MAP 已於 addEnt() 即時維護，支援後續動態新增角色

/* =========================================================
   4. 國旗繪製輔助函式 & 全部高精細向量國旗／州旗
========================================================= */
function biH(c, s, c1, c2) {
    c.fillStyle = c1; c.fillRect(0, 0, s, s / 2 + 1);
    c.fillStyle = c2; c.fillRect(0, s / 2, s, s / 2 + 1);
}
function triH(c, s, c1, c2, c3) {
    c.fillStyle = c1; c.fillRect(0, 0, s, s / 3 + 1);
    c.fillStyle = c2; c.fillRect(0, s / 3, s, s / 3 + 1);
    c.fillStyle = c3; c.fillRect(0, s * 2 / 3, s, s / 3 + 1);
}
function triV(c, s, c1, c2, c3) {
    c.fillStyle = c1; c.fillRect(0, 0, s / 3 + 1, s);
    c.fillStyle = c2; c.fillRect(s / 3, 0, s / 3 + 1, s);
    c.fillStyle = c3; c.fillRect(s * 2 / 3, 0, s / 3 + 1, s);
}
function stripesH(c, s, cols) {
    const h = s / cols.length;
    for (let i = 0; i < cols.length; i++) {
        c.fillStyle = cols[i];
        c.fillRect(0, i * h, s, h + 1);
    }
}
function nordic(c, s, bg, outer, inner = null) {
    c.fillStyle = bg; c.fillRect(0, 0, s, s);
    c.fillStyle = outer;
    c.fillRect(s * 0.28, 0, s * 0.2, s);
    c.fillRect(0, s * 0.4, s, s * 0.2);
    if (inner) {
        c.fillStyle = inner;
        c.fillRect(s * 0.33, 0, s * 0.1, s);
        c.fillRect(0, s * 0.45, s, s * 0.1);
    }
}
function drawShieldPath(c, cx, cy, w, h) {
    const hw = w / 2, hh = h / 2;
    c.beginPath();
    c.moveTo(cx - hw, cy - hh);
    c.lineTo(cx + hw, cy - hh);
    c.lineTo(cx + hw, cy + hh * 0.1);
    c.quadraticCurveTo(cx + hw, cy + hh * 0.72, cx, cy + hh);
    c.quadraticCurveTo(cx - hw, cy + hh * 0.72, cx - hw, cy + hh * 0.1);
    c.closePath();
}
function drawStar(c, cx, cy, spikes, outerR, innerR, rot = -Math.PI / 2, color = '#fff') {
    c.beginPath();
    const step = Math.PI / spikes;
    for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = rot + i * step;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath();
    c.fillStyle = color;
    c.fill();
}
function drawUnionJack(c, x, y, w, h) {
    c.save();
    c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = '#012169'; c.fillRect(x, y, w, h);
    c.strokeStyle = '#fff'; c.lineWidth = Math.max(w, h) * 0.2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke();
    c.strokeStyle = '#C8102E'; c.lineWidth = Math.max(w, h) * 0.085;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke();
    c.fillStyle = '#fff';
    c.fillRect(x + w * 0.38, y, w * 0.24, h);
    c.fillRect(x, y + h * 0.36, w, h * 0.28);
    c.fillStyle = '#C8102E';
    c.fillRect(x + w * 0.43, y, w * 0.14, h);
    c.fillRect(x, y + h * 0.42, w, h * 0.16);
    c.restore();
}
function drawEnsign(c, s, bg, emblemFn) {
    c.fillStyle = bg; c.fillRect(0, 0, s, s);
    drawUnionJack(c, 0, 0, s * 0.54, s * 0.52);
    if (emblemFn) emblemFn(c, s * 0.74, s * 0.54, s * 0.17);
}
function drawCrescentStar(c, cx, cy, r, bg, fg, starColor) {
    c.fillStyle = fg; c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = bg; c.beginPath(); c.arc(cx + r * 0.26, cy, r * 0.82, 0, Math.PI * 2); c.fill();
    drawStar(c, cx + r * 0.95, cy, 5, r * 0.38, r * 0.16, -Math.PI / 2, starColor || fg);
}
function drawSouthernCross(c, cx, cy, r, color = '#fff', gold = false) {
    const col = gold ? '#facc15' : color;
    drawStar(c, cx, cy - r * 0.7, 5, r * 0.22, r * 0.09, -Math.PI / 2, col);
    drawStar(c, cx - r * 0.52, cy - r * 0.08, 5, r * 0.2, r * 0.08, -Math.PI / 2, col);
    drawStar(c, cx + r * 0.55, cy - r * 0.15, 5, r * 0.19, r * 0.08, -Math.PI / 2, col);
    drawStar(c, cx, cy + r * 0.7, 5, r * 0.24, r * 0.1, -Math.PI / 2, col);
    drawStar(c, cx + r * 0.3, cy + r * 0.25, 5, r * 0.12, r * 0.05, -Math.PI / 2, col);
}
function drawMapleLeaf(c, cx, cy, r, color = '#dc2626') {
    c.save(); c.translate(cx, cy); c.scale(r / 20, r / 20);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, -18); c.lineTo(4, -10); c.lineTo(9, -12); c.lineTo(8, -5);
    c.lineTo(17, -6); c.lineTo(13, 0); c.lineTo(15, 4); c.lineTo(6, 6);
    c.lineTo(8, 11); c.lineTo(1.5, 10); c.lineTo(1.5, 18); c.lineTo(-1.5, 18);
    c.lineTo(-1.5, 10); c.lineTo(-8, 11); c.lineTo(-6, 6); c.lineTo(-15, 4);
    c.lineTo(-13, 0); c.lineTo(-17, -6); c.lineTo(-8, -5); c.lineTo(-9, -12); c.lineTo(-4, -10);
    c.closePath(); c.fill();
    c.restore();
}
function drawWelshDragon(c, cx, cy, r) {
    c.save(); c.translate(cx, cy); c.scale(r / 28, r / 28);
    c.fillStyle = '#c8102e';
    c.beginPath();
    c.moveTo(-18, -6); c.lineTo(-12, -14); c.lineTo(-6, -12); c.lineTo(-10, -7);
    c.lineTo(-4, -4); c.lineTo(2, -18); c.lineTo(14, -12); c.lineTo(8, -4);
    c.lineTo(16, -2); c.lineTo(24, -10); c.lineTo(20, 4); c.lineTo(12, 8);
    c.lineTo(16, 17); c.lineTo(10, 17); c.lineTo(6, 9); c.lineTo(-4, 9);
    c.lineTo(-8, 17); c.lineTo(-14, 17); c.lineTo(-10, 7); c.lineTo(-20, 4);
    c.lineTo(-24, 12); c.lineTo(-26, 2); c.closePath();
    c.fill();
    c.restore();
}
function drawUlsterEmblem(c, cx, cy, r) {
    drawStar(c, cx, cy, 6, r * 1.1, r * 0.56, -Math.PI / 2, '#ffffff');
    c.strokeStyle = '#94a3b8'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#facc15';
    drawRoundedRect(c, cx - r * 0.45, cy - r * 1.5, r * 0.9, r * 0.42, 3);
    c.fill();
    c.beginPath();
    c.moveTo(cx - r * 0.45, cy - r * 1.28); c.lineTo(cx - r * 0.28, cy - r * 1.65);
    c.lineTo(cx, cy - r * 1.38); c.lineTo(cx + r * 0.28, cy - r * 1.65); c.lineTo(cx + r * 0.45, cy - r * 1.28);
    c.closePath(); c.fill();
    c.fillStyle = '#dc2626';
    drawRoundedRect(c, cx - r * 0.22, cy - r * 0.12, r * 0.44, r * 0.48, 3);
    c.fill();
    for (let i = -2; i <= 1; i++) {
        c.fillRect(cx + i * r * 0.1 + r * 0.01, cy - r * 0.42, r * 0.08, r * 0.34);
    }
    c.fillRect(cx + r * 0.2, cy - r * 0.02, r * 0.12, r * 0.22);
}

const FLAG_DRAWERS = {
    'TW': (c, s) => {
        c.fillStyle = '#fe0000'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#000095'; c.fillRect(0, 0, s * 0.54, s * 0.52);
        drawStar(c, s * 0.27, s * 0.26, 12, s * 0.18, s * 0.09, -Math.PI / 2, '#fff');
        c.strokeStyle = '#000095'; c.lineWidth = s * 0.022;
        c.beginPath(); c.arc(s * 0.27, s * 0.26, s * 0.095, 0, Math.PI * 2); c.stroke();
    },
    'JP': (c, s) => { c.fillStyle = '#fff'; c.fillRect(0, 0, s, s); c.fillStyle = '#bc002d'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.28, 0, Math.PI * 2); c.fill(); },
    'KR': (c, s) => {
        c.fillStyle = '#fff'; c.fillRect(0, 0, s, s);
        const cx = s / 2, cy = s / 2, r = s * 0.21;
        c.save(); c.translate(cx, cy); c.rotate(-0.55);
        c.fillStyle = '#cd2e3a'; c.beginPath(); c.arc(0, 0, r, Math.PI, 0); c.fill();
        c.fillStyle = '#0047a0'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI); c.fill();
        c.fillStyle = '#cd2e3a'; c.beginPath(); c.arc(-r / 2, 0, r / 2, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#0047a0'; c.beginPath(); c.arc(r / 2, 0, r / 2, 0, Math.PI * 2); c.fill();
        c.restore();
        const drawTri = (ang, gaps) => {
            c.save(); c.translate(cx, cy); c.rotate(ang); c.fillStyle = '#000';
            for (let i = 0; i < 3; i++) {
                const y = -r * 1.4 - i * s * 0.042;
                if (gaps[i]) { c.fillRect(-r * 0.42, y, r * 0.36, s * 0.026); c.fillRect(r * 0.06, y, r * 0.36, s * 0.026); }
                else c.fillRect(-r * 0.42, y, r * 0.84, s * 0.026);
            }
            c.restore();
        };
        drawTri(-0.98, [0, 0, 0]); drawTri(0.98, [1, 0, 1]); drawTri(-2.16, [0, 1, 0]); drawTri(2.16, [1, 1, 1]);
    },
    'CN': (c, s) => {
        c.fillStyle = '#de2910'; c.fillRect(0, 0, s, s);
        drawStar(c, s * 0.24, s * 0.28, 5, s * 0.14, s * 0.055, -Math.PI / 2, '#ffde00');
        [[0.42, 0.14, 0.4], [0.49, 0.25, 0.8], [0.49, 0.39, 0.1], [0.42, 0.5, 0.5]].forEach(([x, y, a]) => {
            drawStar(c, s * x, s * y, 5, s * 0.05, s * 0.02, a, '#ffde00');
        });
    },
    'US': (c, s) => {
        for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 === 0 ? '#b22234' : '#fff'; c.fillRect(0, i * s / 13, s, s / 13 + 1); }
        c.fillStyle = '#3c3b6e'; c.fillRect(0, 0, s * 0.5, s * 7 / 13);
        for (let r = 0; r < 9; r++) {
            const cols = r % 2 === 0 ? 6 : 5;
            const ox = r % 2 === 0 ? 0.045 : 0.086;
            for (let k = 0; k < cols; k++) {
                drawStar(c, s * (ox + k * 0.081), s * (0.055 + r * 0.053), 5, s * 0.022, s * 0.01, -Math.PI / 2, '#fff');
            }
        }
    },
    'CA': (c, s) => { triV(c, s, '#d80621', '#fff', '#d80621'); drawMapleLeaf(c, s / 2, s / 2, s * 0.22, '#d80621'); },
    'GB': (c, s) => drawUnionJack(c, 0, 0, s, s),
    'GB-ENG': (c, s) => { c.fillStyle = '#fff'; c.fillRect(0, 0, s, s); c.fillStyle = '#ce1124'; c.fillRect(s * 0.41, 0, s * 0.18, s); c.fillRect(0, s * 0.41, s, s * 0.18); },
    'GB-SCT': (c, s) => {
        c.fillStyle = '#005eb8'; c.fillRect(0, 0, s, s);
        c.strokeStyle = '#fff'; c.lineWidth = s * 0.19;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.moveTo(s, 0); c.lineTo(0, s); c.stroke();
    },
    'GB-WLS': (c, s) => { biH(c, s, '#ffffff', '#00ab39'); drawWelshDragon(c, s * 0.5, s * 0.5, s * 0.34); },
    'GB-NIR': (c, s) => {
        c.fillStyle = '#fff'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#ce1124'; c.fillRect(s * 0.41, 0, s * 0.18, s); c.fillRect(0, s * 0.41, s, s * 0.18);
        drawUlsterEmblem(c, s * 0.5, s * 0.54, s * 0.17);
    },
    'IE': (c, s) => triV(c, s, '#169b62', '#fff', '#ff883e'),
    'FR': (c, s) => triV(c, s, '#002395', '#fff', '#ed2939'),
    'DE': (c, s) => triH(c, s, '#000', '#dd0000', '#ffce00'),
    'IT': (c, s) => triV(c, s, '#009246', '#fff', '#ce2b37'),
    'ES': (c, s) => {
        stripesH(c, s, ['#aa151b', '#f1bf00', '#f1bf00', '#aa151b']);
        drawShieldPath(c, s * 0.32, s * 0.5, s * 0.16, s * 0.22); c.fillStyle = '#aa151b'; c.fill(); c.strokeStyle = '#facc15'; c.lineWidth = 2; c.stroke();
    },
    'PT': (c, s) => {
        c.fillStyle = '#046a38'; c.fillRect(0, 0, s * 0.42, s);
        c.fillStyle = '#da291c'; c.fillRect(s * 0.42, 0, s * 0.58, s);
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(s * 0.42, s * 0.5, s * 0.16, 0, Math.PI * 2); c.fill();
        drawShieldPath(c, s * 0.42, s * 0.5, s * 0.14, s * 0.18); c.fillStyle = '#da291c'; c.fill();
    },
    'NL': (c, s) => triH(c, s, '#ae1c28', '#fff', '#21468b'),
    'BE': (c, s) => triV(c, s, '#000', '#fae042', '#ed2939'),
    'CH': (c, s) => { c.fillStyle = '#ff0000'; c.fillRect(0, 0, s, s); c.fillStyle = '#fff'; c.fillRect(s * 0.4, s * 0.2, s * 0.2, s * 0.6); c.fillRect(s * 0.2, s * 0.4, s * 0.6, s * 0.2); },
    'AT': (c, s) => triH(c, s, '#ed2939', '#fff', '#ed2939'),
    'SE': (c, s) => nordic(c, s, '#006aa7', '#fecc00'),
    'NO': (c, s) => nordic(c, s, '#ba0c2f', '#fff', '#00205b'),
    'DK': (c, s) => nordic(c, s, '#c60c30', '#fff'),
    'FI': (c, s) => nordic(c, s, '#fff', '#003580'),
    'IS': (c, s) => nordic(c, s, '#02529c', '#fff', '#dc1e35'),
    'PL': (c, s) => biH(c, s, '#fff', '#dc143c'),
    'CZ': (c, s) => { biH(c, s, '#fff', '#d7141a'); c.fillStyle = '#11457e'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.52, s / 2); c.lineTo(0, s); c.closePath(); c.fill(); },
    'SK': (c, s) => { triH(c, s, '#fff', '#0b4ea2', '#ee1c25'); drawShieldPath(c, s * 0.34, s * 0.5, s * 0.18, s * 0.24); c.fillStyle = '#ee1c25'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke(); },
    'HU': (c, s) => triH(c, s, '#ce2939', '#fff', '#477050'),
    'RO': (c, s) => triV(c, s, '#002b7f', '#fcd116', '#ce1126'),
    'BG': (c, s) => triH(c, s, '#fff', '#00966e', '#d62612'),
    'GR': (c, s) => {
        for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 === 0 ? '#0d5eaf' : '#fff'; c.fillRect(0, i * s / 9, s, s / 9 + 1); }
        c.fillStyle = '#0d5eaf'; c.fillRect(0, 0, s * 0.45, s * 5 / 9);
        c.fillStyle = '#fff'; c.fillRect(s * 0.17, 0, s * 0.11, s * 5 / 9); c.fillRect(0, s * 2 / 9, s * 0.45, s / 9);
    },
    'HR': (c, s) => {
        triH(c, s, '#ff0000', '#fff', '#171796');
        drawShieldPath(c, s * 0.5, s * 0.52, s * 0.26, s * 0.28); c.save(); c.clip();
        for (let r = 0; r < 5; r++) for (let k = 0; k < 5; k++) { c.fillStyle = (r + k) % 2 === 0 ? '#dc2626' : '#fff'; c.fillRect(s * 0.37 + k * s * 0.052, s * 0.38 + r * s * 0.056, s * 0.054, s * 0.058); }
        c.restore(); c.strokeStyle = '#171796'; c.lineWidth = 1.5; drawShieldPath(c, s * 0.5, s * 0.52, s * 0.26, s * 0.28); c.stroke();
    },
    'RS': (c, s) => { triH(c, s, '#c6363c', '#0c4076', '#fff'); drawShieldPath(c, s * 0.35, s * 0.5, s * 0.16, s * 0.22); c.fillStyle = '#c6363c'; c.fill(); c.strokeStyle = '#facc15'; c.lineWidth = 1.5; c.stroke(); },
    'SI': (c, s) => triH(c, s, '#fff', '#005da4', '#ed1c24'),
    'UA': (c, s) => biH(c, s, '#005bbb', '#ffd500'),
    'BY': (c, s) => { stripesH(c, s, ['#c8313e', '#c8313e', '#4aa657']); c.fillStyle = '#fff'; c.fillRect(0, 0, s * 0.18, s); c.fillStyle = '#c8313e'; c.fillRect(s * 0.04, 0, s * 0.06, s); },
    'RU': (c, s) => triH(c, s, '#fff', '#0039a6', '#d52b1e'),
    'EE': (c, s) => triH(c, s, '#0072ce', '#000', '#fff'),
    'LV': (c, s) => stripesH(c, s, ['#9e3039', '#9e3039', '#fff', '#9e3039', '#9e3039']),
    'LT': (c, s) => triH(c, s, '#fdb913', '#006a44', '#c1272d'),
    'AL': (c, s) => {
        c.fillStyle = '#e41e20'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#000';
        c.beginPath(); c.moveTo(s * 0.5, s * 0.28); c.lineTo(s * 0.3, s * 0.42); c.lineTo(s * 0.22, s * 0.62); c.lineTo(s * 0.42, s * 0.56); c.lineTo(s * 0.5, s * 0.78); c.lineTo(s * 0.58, s * 0.56); c.lineTo(s * 0.78, s * 0.62); c.lineTo(s * 0.7, s * 0.42); c.closePath(); c.fill();
        c.beginPath(); c.arc(s * 0.42, s * 0.3, s * 0.06, 0, Math.PI * 2); c.arc(s * 0.58, s * 0.3, s * 0.06, 0, Math.PI * 2); c.fill();
    },
    'CY': (c, s) => {
        c.fillStyle = '#fff'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#d57800'; c.beginPath(); c.ellipse(s * 0.5, s * 0.45, s * 0.2, s * 0.1, -0.25, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#4e5b31'; c.lineWidth = 4; c.beginPath(); c.arc(s * 0.5, s * 0.52, s * 0.24, 0.3, Math.PI - 0.3); c.stroke();
    },
    'MT': (c, s) => { c.fillStyle = '#fff'; c.fillRect(0, 0, s / 2, s); c.fillStyle = '#cf142b'; c.fillRect(s / 2, 0, s / 2, s); c.fillStyle = '#cbd5e1'; c.fillRect(s * 0.12, s * 0.16, s * 0.14, s * 0.14); },
    'LU': (c, s) => triH(c, s, '#ed2939', '#fff', '#00a1de'),
    'MC': (c, s) => biH(c, s, '#ce1126', '#fff'),
    'AD': (c, s) => { triV(c, s, '#10069f', '#fedd00', '#d50032'); drawShieldPath(c, s / 2, s / 2, s * 0.18, s * 0.22); c.fillStyle = '#b45309'; c.fill(); },
    'SM': (c, s) => biH(c, s, '#fff', '#5eb6e4'),
    'VA': (c, s) => { c.fillStyle = '#ffe000'; c.fillRect(0, 0, s / 2, s); c.fillStyle = '#fff'; c.fillRect(s / 2, 0, s / 2, s); drawStar(c, s * 0.72, s * 0.48, 4, s * 0.12, s * 0.05, 0, '#facc15'); },
    'LI': (c, s) => { biH(c, s, '#002b7f', '#ce1126'); drawStar(c, s * 0.28, s * 0.25, 5, s * 0.1, s * 0.05, -Math.PI / 2, '#facc15'); },
    'AU': (c, s) => drawEnsign(c, s, '#012169', (cc, ex, ey, er) => {
        drawStar(cc, s * 0.27, s * 0.72, 7, s * 0.11, s * 0.05, -Math.PI / 2, '#fff');
        drawSouthernCross(cc, ex, ey, er * 1.15, '#fff', false);
    }),
    'NZ': (c, s) => drawEnsign(c, s, '#012169', (cc, ex, ey, er) => {
        [[0, -0.75], [-0.52, -0.05], [0.55, -0.18], [0, 0.72]].forEach(([dx, dy]) => {
            drawStar(cc, ex + dx * er, ey + dy * er, 5, er * 0.26, er * 0.11, -Math.PI / 2, '#fff');
            drawStar(cc, ex + dx * er, ey + dy * er, 5, er * 0.17, er * 0.07, -Math.PI / 2, '#cc142b');
        });
    }),
    'PG': (c, s) => {
        c.fillStyle = '#ce1126'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#000'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.lineTo(0, s); c.closePath(); c.fill();
        drawSouthernCross(c, s * 0.26, s * 0.72, s * 0.14, '#fff', false);
        drawStar(c, s * 0.74, s * 0.3, 6, s * 0.14, s * 0.06, 0, '#fcd116');
    },
    'FJ': (c, s) => drawEnsign(c, s, '#68bfe5', (cc, ex, ey, er) => {
        drawShieldPath(cc, ex, ey, er * 1.25, er * 1.4); cc.fillStyle = '#fff'; cc.fill(); cc.strokeStyle = '#ce1126'; cc.lineWidth = 2.5; cc.stroke();
        cc.fillStyle = '#ce1126'; cc.fillRect(ex - er * 0.1, ey - er * 0.65, er * 0.2, er * 1.3); cc.fillRect(ex - er * 0.6, ey - er * 0.12, er * 1.2, er * 0.22);
    }),
    'WS': (c, s) => { c.fillStyle = '#ce1126'; c.fillRect(0, 0, s, s); c.fillStyle = '#002b7f'; c.fillRect(0, 0, s * 0.5, s * 0.5); drawSouthernCross(c, s * 0.25, s * 0.26, s * 0.15, '#fff', false); },
    'TO': (c, s) => { c.fillStyle = '#c10000'; c.fillRect(0, 0, s, s); c.fillStyle = '#fff'; c.fillRect(0, 0, s * 0.48, s * 0.48); c.fillStyle = '#c10000'; c.fillRect(s * 0.19, s * 0.08, s * 0.1, s * 0.32); c.fillRect(s * 0.08, s * 0.19, s * 0.32, s * 0.1); },
    'MH': (c, s) => {
        c.fillStyle = '#003893'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#dd7500'; c.beginPath(); c.moveTo(0, s); c.lineTo(s, s * 0.15); c.lineTo(s, s * 0.32); c.closePath(); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, s); c.lineTo(s, s * 0.32); c.lineTo(s, s * 0.5); c.closePath(); c.fill();
        drawStar(c, s * 0.26, s * 0.28, 12, s * 0.17, s * 0.07, 0, '#fff');
    },
    'KI': (c, s) => {
        c.fillStyle = '#ce1126'; c.fillRect(0, 0, s, s * 0.58);
        c.fillStyle = '#fcd116'; c.beginPath(); c.arc(s * 0.5, s * 0.56, s * 0.19, Math.PI, 0); c.fill();
        for (let i = 0; i < 6; i++) {
            c.fillStyle = i % 2 === 0 ? '#fff' : '#003f87';
            c.fillRect(0, s * 0.56 + i * s * 0.075, s, s * 0.08);
        }
        c.strokeStyle = '#fcd116'; c.lineWidth = 3; c.beginPath(); c.arc(s * 0.43, s * 0.25, s * 0.08, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
        c.beginPath(); c.arc(s * 0.57, s * 0.25, s * 0.08, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    },
    'FM': (c, s) => {
        c.fillStyle = '#75b2dd'; c.fillRect(0, 0, s, s);
        [[0.5, 0.25], [0.5, 0.75], [0.25, 0.5], [0.75, 0.5]].forEach(([x, y]) => drawStar(c, s * x, s * y, 5, s * 0.09, s * 0.04, -Math.PI / 2, '#fff'));
    },
    'PW': (c, s) => { c.fillStyle = '#4aadd6'; c.fillRect(0, 0, s, s); c.fillStyle = '#ffde00'; c.beginPath(); c.arc(s * 0.44, s * 0.5, s * 0.24, 0, Math.PI * 2); c.fill(); },
    'SG': (c, s) => {
        biH(c, s, '#ef3340', '#fff');
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 0.28, s * 0.25, s * 0.14, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ef3340'; c.beginPath(); c.arc(s * 0.33, s * 0.25, s * 0.125, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 5; i++) {
            const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
            drawStar(c, s * 0.35 + Math.cos(a) * s * 0.075, s * 0.25 + Math.sin(a) * s * 0.075, 5, s * 0.028, s * 0.012, -Math.PI / 2, '#fff');
        }
    },
    'MY': (c, s) => {
        for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 === 0 ? '#cc0001' : '#fff'; c.fillRect(0, i * s / 14, s, s / 14 + 1); }
        c.fillStyle = '#010066'; c.fillRect(0, 0, s * 0.54, s * 8 / 14);
        c.fillStyle = '#ffcc00'; c.beginPath(); c.arc(s * 0.24, s * 0.29, s * 0.14, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#010066'; c.beginPath(); c.arc(s * 0.28, s * 0.29, s * 0.115, 0, Math.PI * 2); c.fill();
        drawStar(c, s * 0.38, s * 0.29, 14, s * 0.1, s * 0.045, 0, '#ffcc00');
    },
    'ID': (c, s) => biH(c, s, '#ce1126', '#fff'),
    'PH': (c, s) => {
        biH(c, s, '#0038a8', '#ce1126');
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.48, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        drawStar(c, s * 0.2, s / 2, 8, s * 0.11, s * 0.05, 0, '#fcd116');
        drawStar(c, s * 0.08, s * 0.22, 5, s * 0.045, s * 0.02, -Math.PI / 2, '#fcd116');
        drawStar(c, s * 0.08, s * 0.78, 5, s * 0.045, s * 0.02, -Math.PI / 2, '#fcd116');
        drawStar(c, s * 0.38, s * 0.5, 5, s * 0.045, s * 0.02, -Math.PI / 2, '#fcd116');
    },
    'TH': (c, s) => stripesH(c, s, ['#a51931', '#f4f5f8', '#2d2a4a', '#2d2a4a', '#f4f5f8', '#a51931']),
    'VN': (c, s) => { c.fillStyle = '#da251d'; c.fillRect(0, 0, s, s); drawStar(c, s / 2, s / 2, 5, s * 0.25, s * 0.1, -Math.PI / 2, '#ff0'); },
    'KH': (c, s) => {
        stripesH(c, s, ['#032ea1', '#e00025', '#e00025', '#032ea1']);
        c.fillStyle = '#fff';
        c.fillRect(s * 0.32, s * 0.5, s * 0.36, s * 0.16);
        c.fillRect(s * 0.45, s * 0.34, s * 0.1, s * 0.2);
        c.fillRect(s * 0.34, s * 0.4, s * 0.08, s * 0.14);
        c.fillRect(s * 0.58, s * 0.4, s * 0.08, s * 0.14);
    },
    'LA': (c, s) => { stripesH(c, s, ['#ce1126', '#002868', '#002868', '#ce1126']); c.fillStyle = '#fff'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.18, 0, Math.PI * 2); c.fill(); },
    'MM': (c, s) => { triH(c, s, '#fecb00', '#34b233', '#ea2839'); drawStar(c, s / 2, s / 2, 5, s * 0.26, s * 0.1, -Math.PI / 2, '#fff'); },
    'BN': (c, s) => {
        c.fillStyle = '#f7e017'; c.fillRect(0, 0, s, s);
        c.strokeStyle = '#fff'; c.lineWidth = s * 0.18; c.beginPath(); c.moveTo(0, s * 0.18); c.lineTo(s, s * 0.72); c.stroke();
        c.strokeStyle = '#000'; c.lineWidth = s * 0.1; c.beginPath(); c.moveTo(0, s * 0.25); c.lineTo(s, s * 0.79); c.stroke();
        c.fillStyle = '#cf1126'; c.beginPath(); c.arc(s * 0.5, s * 0.52, s * 0.15, 0, Math.PI * 2); c.fill();
    },
    'TL': (c, s) => {
        c.fillStyle = '#dc241f'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#ffc726'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.58, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        c.fillStyle = '#000'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.36, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        drawStar(c, s * 0.15, s / 2, 5, s * 0.1, s * 0.04, -0.35, '#fff');
    },
    'IN': (c, s) => {
        triH(c, s, '#ff9933', '#fff', '#138808');
        c.strokeStyle = '#000080'; c.lineWidth = s * 0.028;
        c.beginPath(); c.arc(s / 2, s / 2, s * 0.13, 0, Math.PI * 2); c.stroke();
        c.lineWidth = 1.2;
        for (let i = 0; i < 24; i++) {
            const a = i * Math.PI / 12;
            c.beginPath(); c.moveTo(s / 2, s / 2); c.lineTo(s / 2 + Math.cos(a) * s * 0.13, s / 2 + Math.sin(a) * s * 0.13); c.stroke();
        }
    },
    'PK': (c, s) => { c.fillStyle = '#01411c'; c.fillRect(0, 0, s, s); c.fillStyle = '#fff'; c.fillRect(0, 0, s * 0.25, s); drawCrescentStar(c, s * 0.59, s * 0.5, s * 0.2, '#01411c', '#fff', '#fff'); },
    'BD': (c, s) => { c.fillStyle = '#006a4e'; c.fillRect(0, 0, s, s); c.fillStyle = '#f42a41'; c.beginPath(); c.arc(s * 0.45, s * 0.5, s * 0.24, 0, Math.PI * 2); c.fill(); },
    'LK': (c, s) => {
        c.fillStyle = '#ffbe29'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#00534e'; c.fillRect(s * 0.07, s * 0.1, s * 0.16, s * 0.8);
        c.fillStyle = '#eb7400'; c.fillRect(s * 0.23, s * 0.1, s * 0.16, s * 0.8);
        c.fillStyle = '#8d153a'; c.fillRect(s * 0.44, s * 0.1, s * 0.49, s * 0.8);
        c.fillStyle = '#ffbe29';
        [[0.49, 0.16], [0.88, 0.16], [0.49, 0.84], [0.88, 0.84]].forEach(([x, y]) => {
            c.beginPath(); c.arc(s * x, s * y, s * 0.036, 0, Math.PI * 2); c.fill();
        });
        c.fillRect(s * 0.61, s * 0.42, s * 0.18, s * 0.16);
        c.fillRect(s * 0.57, s * 0.29, s * 0.03, s * 0.24);
    },
    'NP': (c, s) => {
        c.fillStyle = '#0f172a'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#dc143c'; c.strokeStyle = '#003893'; c.lineWidth = s * 0.05;
        c.beginPath(); c.moveTo(s * 0.18, s * 0.1); c.lineTo(s * 0.78, s * 0.42); c.lineTo(s * 0.42, s * 0.44); c.lineTo(s * 0.84, s * 0.88); c.lineTo(s * 0.18, s * 0.88); c.closePath(); c.fill(); c.stroke();
        drawStar(c, s * 0.36, s * 0.7, 12, s * 0.11, s * 0.06, 0, '#fff');
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 0.36, s * 0.32, s * 0.08, 0, Math.PI); c.fill();
    },
    'BT': (c, s) => {
        c.fillStyle = '#ffd520'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#ff4e12'; c.beginPath(); c.moveTo(s, 0); c.lineTo(s, s); c.lineTo(0, s); c.closePath(); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = s * 0.11; c.lineCap = 'round';
        c.beginPath(); c.moveTo(s * 0.25, s * 0.7); c.quadraticCurveTo(s * 0.5, s * 0.35, s * 0.75, s * 0.3); c.stroke();
    },
    'MV': (c, s) => { c.fillStyle = '#d21034'; c.fillRect(0, 0, s, s); c.fillStyle = '#007e3a'; c.fillRect(s * 0.18, s * 0.22, s * 0.64, s * 0.56); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 0.52, s * 0.5, s * 0.16, 0, Math.PI * 2); c.fill(); c.fillStyle = '#007e3a'; c.beginPath(); c.arc(s * 0.57, s * 0.5, s * 0.15, 0, Math.PI * 2); c.fill(); },
    'MN': (c, s) => {
        triV(c, s, '#da2032', '#0066b3', '#da2032');
        c.fillStyle = '#ffd900'; c.fillRect(s * 0.14, s * 0.35, s * 0.06, s * 0.3);
        c.beginPath(); c.arc(s * 0.17, s * 0.27, s * 0.055, 0, Math.PI * 2); c.fill();
    },
    'KZ': (c, s) => {
        c.fillStyle = '#00afca'; c.fillRect(0, 0, s, s);
        drawStar(c, s * 0.5, s * 0.44, 16, s * 0.18, s * 0.11, 0, '#fec50c');
        c.fillStyle = '#fec50c'; c.fillRect(s * 0.06, 0, s * 0.06, s);
        c.beginPath(); c.arc(s * 0.5, s * 0.66, s * 0.16, Math.PI * 0.15, Math.PI * 0.85); c.lineWidth = s * 0.045; c.strokeStyle = '#fec50c'; c.stroke();
    },
    'UZ': (c, s) => {
        stripesH(c, s, ['#0099b5', '#0099b5', '#ce1126', '#fff', '#fff', '#ce1126', '#1eb53a', '#1eb53a']);
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 0.22, s * 0.16, s * 0.08, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#0099b5'; c.beginPath(); c.arc(s * 0.25, s * 0.16, s * 0.07, 0, Math.PI * 2); c.fill();
    },
    'KP': (c, s) => {
        stripesH(c, s, ['#024fa2', '#fff', '#ed1c27', '#ed1c27', '#ed1c27', '#fff', '#024fa2']);
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 0.34, s * 0.5, s * 0.16, 0, Math.PI * 2); c.fill();
        drawStar(c, s * 0.34, s * 0.5, 5, s * 0.13, s * 0.055, -Math.PI / 2, '#ed1c27');
    },
    'TR': (c, s) => { c.fillStyle = '#e30a17'; c.fillRect(0, 0, s, s); drawCrescentStar(c, s * 0.44, s * 0.5, s * 0.22, '#e30a17', '#fff', '#fff'); },
    'SA': (c, s) => {
        c.fillStyle = '#006c35'; c.fillRect(0, 0, s, s);
        c.strokeStyle = '#fff'; c.lineWidth = s * 0.042; c.lineCap = 'round';
        c.beginPath(); c.moveTo(s * 0.2, s * 0.44); c.quadraticCurveTo(s * 0.36, s * 0.36, s * 0.5, s * 0.44);
        c.quadraticCurveTo(s * 0.64, s * 0.34, s * 0.8, s * 0.42); c.stroke();
        c.fillStyle = '#fff'; c.fillRect(s * 0.24, s * 0.63, s * 0.48, s * 0.042);
        c.fillRect(s * 0.66, s * 0.57, s * 0.036, s * 0.16);
        c.fillRect(s * 0.72, s * 0.61, s * 0.06, s * 0.08);
    },
    'IR': (c, s) => { triH(c, s, '#239f40', '#fff', '#da0000'); c.fillStyle = '#da0000'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.09, 0, Math.PI * 2); c.fill(); },
    'IQ': (c, s) => triH(c, s, '#ce1126', '#fff', '#000'),
    'IL': (c, s) => {
        c.fillStyle = '#fff'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#0038b8'; c.fillRect(0, s * 0.14, s, s * 0.13); c.fillRect(0, s * 0.73, s, s * 0.13);
        c.strokeStyle = '#0038b8'; c.lineWidth = s * 0.035;
        const r = s * 0.17;
        c.beginPath(); c.moveTo(s / 2, s / 2 - r); c.lineTo(s / 2 + r * 0.87, s / 2 + r * 0.5); c.lineTo(s / 2 - r * 0.87, s / 2 + r * 0.5); c.closePath(); c.stroke();
        c.beginPath(); c.moveTo(s / 2, s / 2 + r); c.lineTo(s / 2 + r * 0.87, s / 2 - r * 0.5); c.lineTo(s / 2 - r * 0.87, s / 2 - r * 0.5); c.closePath(); c.stroke();
    },
    'JO': (c, s) => { triH(c, s, '#000', '#fff', '#007a3d'); c.fillStyle = '#ce1126'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.45, s / 2); c.lineTo(0, s); c.closePath(); c.fill(); drawStar(c, s * 0.16, s / 2, 7, s * 0.07, s * 0.03, 0, '#fff'); },
    'LB': (c, s) => {
        stripesH(c, s, ['#ed1c24', '#fff', '#fff', '#ed1c24']);
        c.fillStyle = '#00a651';
        c.beginPath(); c.moveTo(s * 0.5, s * 0.3); c.lineTo(s * 0.36, s * 0.65); c.lineTo(s * 0.64, s * 0.65); c.closePath(); c.fill();
        c.fillRect(s * 0.47, s * 0.62, s * 0.06, s * 0.1);
    },
    'AE': (c, s) => { triH(c, s, '#00732f', '#fff', '#000'); c.fillStyle = '#ff0000'; c.fillRect(0, 0, s * 0.28, s); },
    'QA': (c, s) => {
        c.fillStyle = '#8d1b3d'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.3, 0);
        for (let i = 0; i < 9; i++) { c.lineTo(s * 0.4, (i + 0.5) * s / 9); c.lineTo(s * 0.3, (i + 1) * s / 9); }
        c.lineTo(0, s); c.closePath(); c.fill();
    },
    'KW': (c, s) => { triH(c, s, '#007a3d', '#fff', '#ce1126'); c.fillStyle = '#000'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.28, s / 3); c.lineTo(s * 0.28, s * 2 / 3); c.lineTo(0, s); c.closePath(); c.fill(); },
    'BH': (c, s) => {
        c.fillStyle = '#ce1126'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.3, 0);
        for (let i = 0; i < 5; i++) { c.lineTo(s * 0.46, (i + 0.5) * s / 5); c.lineTo(s * 0.3, (i + 1) * s / 5); }
        c.lineTo(0, s); c.closePath(); c.fill();
    },
    'OM': (c, s) => { triH(c, s, '#fff', '#db161b', '#008000'); c.fillStyle = '#db161b'; c.fillRect(0, 0, s * 0.3, s); },
    'BR': (c, s) => {
        c.fillStyle = '#009c3b'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#ffdf00'; c.beginPath(); c.moveTo(s / 2, s * 0.14); c.lineTo(s * 0.88, s / 2); c.lineTo(s / 2, s * 0.86); c.lineTo(s * 0.12, s / 2); c.closePath(); c.fill();
        c.fillStyle = '#002776'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.2, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = s * 0.04; c.beginPath(); c.arc(s / 2, s * 0.64, s * 0.24, Math.PI * 1.18, Math.PI * 1.82); c.stroke();
    },
    'AR': (c, s) => { triH(c, s, '#74acdf', '#fff', '#74acdf'); drawStar(c, s / 2, s / 2, 12, s * 0.13, s * 0.08, 0, '#f6b40e'); },
    'UY': (c, s) => {
        for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 === 0 ? '#fff' : '#0038a8'; c.fillRect(0, i * s / 9, s, s / 9 + 1); }
        c.fillStyle = '#fff'; c.fillRect(0, 0, s * 0.44, s * 5 / 9);
        drawStar(c, s * 0.22, s * 0.26, 12, s * 0.13, s * 0.075, 0, '#fcd116');
    },
    'CL': (c, s) => { biH(c, s, '#fff', '#d52b1e'); c.fillStyle = '#0039a6'; c.fillRect(0, 0, s * 0.46, s / 2); drawStar(c, s * 0.23, s * 0.25, 5, s * 0.12, s * 0.05, -Math.PI / 2, '#fff'); },
    'CO': (c, s) => stripesH(c, s, ['#fcd116', '#fcd116', '#003893', '#ce1126']),
    'PE': (c, s) => triV(c, s, '#d91023', '#fff', '#d91023'),
    'VE': (c, s) => { triH(c, s, '#fcd116', '#00247d', '#cf142b'); for (let i = 0; i < 7; i++) { const a = Math.PI * 1.15 + i * 0.14; drawStar(c, s / 2 + Math.cos(a) * s * 0.26, s * 0.64 + Math.sin(a) * s * 0.22, 5, s * 0.028, s * 0.012, 0, '#fff'); } },
    'EC': (c, s) => { stripesH(c, s, ['#ffdd00', '#ffdd00', '#034ea2', '#ed1c24']); c.fillStyle = '#facc15'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.1, 0, Math.PI * 2); c.fill(); },
    'BO': (c, s) => triH(c, s, '#d52b1e', '#f9e300', '#007934'),
    'PY': (c, s) => { triH(c, s, '#d52b1e', '#fff', '#0038a8'); c.fillStyle = '#facc15'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.08, 0, Math.PI * 2); c.fill(); },
    'MX': (c, s) => {
        triV(c, s, '#006847', '#fff', '#ce1126');
        c.fillStyle = '#78350f'; c.beginPath(); c.arc(s * 0.5, s * 0.48, s * 0.09, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#15803d'; c.beginPath(); c.arc(s * 0.5, s * 0.58, s * 0.08, 0, Math.PI); c.fill();
    },
    'CU': (c, s) => {
        stripesH(c, s, ['#002a8f', '#fff', '#002a8f', '#fff', '#002a8f']);
        c.fillStyle = '#cf142b'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.48, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        drawStar(c, s * 0.18, s / 2, 5, s * 0.11, s * 0.045, -Math.PI / 2, '#fff');
    },
    'JM': (c, s) => {
        c.fillStyle = '#009b3a'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#000';
        c.beginPath(); c.moveTo(0, 0); c.lineTo(s / 2, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(s, 0); c.lineTo(s / 2, s / 2); c.lineTo(s, s); c.closePath(); c.fill();
        c.strokeStyle = '#fed100'; c.lineWidth = s * 0.17;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.moveTo(s, 0); c.lineTo(0, s); c.stroke();
    },
    'DO': (c, s) => {
        c.fillStyle = '#002d62'; c.fillRect(0, 0, s / 2, s / 2); c.fillRect(s / 2, s / 2, s / 2, s / 2);
        c.fillStyle = '#ce1126'; c.fillRect(s / 2, 0, s / 2, s / 2); c.fillRect(0, s / 2, s / 2, s / 2);
        c.fillStyle = '#fff'; c.fillRect(s * 0.42, 0, s * 0.16, s); c.fillRect(0, s * 0.42, s, s * 0.16);
    },
    'HT': (c, s) => biH(c, s, '#00209f', '#d21034'),
    'PA': (c, s) => {
        c.fillStyle = '#fff'; c.fillRect(0, 0, s / 2, s / 2); c.fillRect(s / 2, s / 2, s / 2, s / 2);
        c.fillStyle = '#da121a'; c.fillRect(s / 2, 0, s / 2, s / 2); c.fillStyle = '#072357'; c.fillRect(0, s / 2, s / 2, s / 2);
        drawStar(c, s * 0.25, s * 0.25, 5, s * 0.1, s * 0.04, -Math.PI / 2, '#072357');
        drawStar(c, s * 0.75, s * 0.75, 5, s * 0.1, s * 0.04, -Math.PI / 2, '#da121a');
    },
    'CR': (c, s) => stripesH(c, s, ['#002b7f', '#fff', '#ce1126', '#ce1126', '#fff', '#002b7f']),
    'BB': (c, s) => {
        triV(c, s, '#00267f', '#ffc726', '#00267f');
        c.fillStyle = '#000'; c.fillRect(s * 0.48, s * 0.34, s * 0.04, s * 0.34);
        c.fillRect(s * 0.39, s * 0.38, s * 0.04, s * 0.2); c.fillRect(s * 0.57, s * 0.38, s * 0.04, s * 0.2);
        c.fillRect(s * 0.39, s * 0.54, s * 0.22, s * 0.045);
    },
    'EG': (c, s) => { triH(c, s, '#ce1126', '#fff', '#000'); c.fillStyle = '#c09300'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.08, 0, Math.PI * 2); c.fill(); },
    'ZA': (c, s) => {
        biH(c, s, '#e03c31', '#001489');
        c.strokeStyle = '#fff'; c.lineWidth = s * 0.24; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.45, s / 2); c.lineTo(0, s); c.moveTo(s * 0.45, s / 2); c.lineTo(s, s / 2); c.stroke();
        c.strokeStyle = '#007749'; c.lineWidth = s * 0.16; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.45, s / 2); c.lineTo(0, s); c.moveTo(s * 0.45, s / 2); c.lineTo(s, s / 2); c.stroke();
        c.fillStyle = '#ffb81c'; c.beginPath(); c.moveTo(0, s * 0.14); c.lineTo(s * 0.32, s / 2); c.lineTo(0, s * 0.86); c.closePath(); c.fill();
        c.fillStyle = '#000'; c.beginPath(); c.moveTo(0, s * 0.24); c.lineTo(s * 0.24, s / 2); c.lineTo(0, s * 0.76); c.closePath(); c.fill();
    },
    'MA': (c, s) => {
        c.fillStyle = '#c1272d'; c.fillRect(0, 0, s, s);
        c.save(); c.translate(s / 2, s / 2); c.strokeStyle = '#006233'; c.lineWidth = s * 0.036;
        c.beginPath();
        for (let i = 0; i < 6; i++) {
            const a = -Math.PI / 2 + i * Math.PI * 4 / 5;
            if (i === 0) c.moveTo(Math.cos(a) * s * 0.23, Math.sin(a) * s * 0.23);
            else c.lineTo(Math.cos(a) * s * 0.23, Math.sin(a) * s * 0.23);
        }
        c.stroke(); c.restore();
    },
    'DZ': (c, s) => { c.fillStyle = '#006233'; c.fillRect(0, 0, s / 2, s); c.fillStyle = '#fff'; c.fillRect(s / 2, 0, s / 2, s); drawCrescentStar(c, s * 0.5, s * 0.5, s * 0.22, '#fff', '#d21034', '#d21034'); },
    'TN': (c, s) => { c.fillStyle = '#e70013'; c.fillRect(0, 0, s, s); c.fillStyle = '#fff'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.24, 0, Math.PI * 2); c.fill(); drawCrescentStar(c, s * 0.48, s / 2, s * 0.14, '#fff', '#e70013', '#e70013'); },
    'NG': (c, s) => triV(c, s, '#008751', '#fff', '#008751'),
    'KE': (c, s) => {
        stripesH(c, s, ['#000', '#000', '#fff', '#bb0000', '#bb0000', '#fff', '#006600', '#006600']);
        c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(s * 0.34, s * 0.78); c.lineTo(s * 0.66, s * 0.22); c.moveTo(s * 0.66, s * 0.78); c.lineTo(s * 0.34, s * 0.22); c.stroke();
        c.fillStyle = '#bb0000'; c.beginPath(); c.ellipse(s / 2, s / 2, s * 0.13, s * 0.24, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    },
    'GH': (c, s) => { triH(c, s, '#ce1126', '#fcd116', '#006b3f'); drawStar(c, s / 2, s / 2, 5, s * 0.12, s * 0.05, -Math.PI / 2, '#000'); },
    'ET': (c, s) => { triH(c, s, '#078930', '#fcdd09', '#da121a'); c.fillStyle = '#0f47af'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.18, 0, Math.PI * 2); c.fill(); drawStar(c, s / 2, s / 2, 5, s * 0.13, s * 0.05, -Math.PI / 2, '#fcdd09'); },
    'UG': (c, s) => { stripesH(c, s, ['#000', '#fcdc04', '#d90000', '#000', '#fcdc04', '#d90000']); c.fillStyle = '#fff'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.16, 0, Math.PI * 2); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(s / 2, s * 0.5, s * 0.065, 0, Math.PI * 2); c.fill(); },
    'TZ': (c, s) => { c.fillStyle = '#1eb53a'; c.fillRect(0, 0, s, s); c.fillStyle = '#00a3dd'; c.beginPath(); c.moveTo(s, 0); c.lineTo(s, s); c.lineTo(0, s); c.closePath(); c.fill(); c.strokeStyle = '#fcd116'; c.lineWidth = s * 0.24; c.beginPath(); c.moveTo(0, s); c.lineTo(s, 0); c.stroke(); c.strokeStyle = '#000'; c.lineWidth = s * 0.15; c.beginPath(); c.moveTo(0, s); c.lineTo(s, 0); c.stroke(); },
    'SN': (c, s) => { triV(c, s, '#00853f', '#fdef42', '#e31b23'); drawStar(c, s / 2, s / 2, 5, s * 0.12, s * 0.05, -Math.PI / 2, '#00853f'); },
    'CM': (c, s) => { triV(c, s, '#007a5e', '#ce1126', '#fcd116'); drawStar(c, s / 2, s / 2, 5, s * 0.12, s * 0.05, -Math.PI / 2, '#fcd116'); },
    'CI': (c, s) => triV(c, s, '#f77f00', '#fff', '#009e60'),
    'AO': (c, s) => { biH(c, s, '#cc092f', '#000'); drawStar(c, s / 2, s / 2, 8, s * 0.18, s * 0.13, 0, '#ffcb00'); c.fillStyle = '#000'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.1, 0, Math.PI * 2); c.fill(); },
    'MZ': (c, s) => { triH(c, s, '#007168', '#000', '#fce100'); c.fillStyle = '#d21034'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.45, s / 2); c.lineTo(0, s); c.closePath(); c.fill(); drawStar(c, s * 0.17, s / 2, 5, s * 0.11, s * 0.045, -Math.PI / 2, '#fce100'); },
    'ZW': (c, s) => { stripesH(c, s, ['#319208', '#ffd200', '#de2010', '#000', '#de2010', '#ffd200', '#319208']); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.42, s / 2); c.lineTo(0, s); c.closePath(); c.fill(); drawStar(c, s * 0.16, s / 2, 5, s * 0.1, s * 0.04, -Math.PI / 2, '#de2010'); },
    'CD': (c, s) => { c.fillStyle = '#007fff'; c.fillRect(0, 0, s, s); c.strokeStyle = '#f7d618'; c.lineWidth = s * 0.22; c.beginPath(); c.moveTo(0, s); c.lineTo(s, 0); c.stroke(); c.strokeStyle = '#ce1021'; c.lineWidth = s * 0.14; c.beginPath(); c.moveTo(0, s); c.lineTo(s, 0); c.stroke(); drawStar(c, s * 0.24, s * 0.26, 5, s * 0.12, s * 0.05, -Math.PI / 2, '#f7d618'); },
    'AF': (c, s) => {
        triV(c, s, '#000000', '#bf0000', '#009900');
        c.strokeStyle = '#fff'; c.lineWidth = s * 0.032; c.beginPath(); c.arc(s / 2, s / 2, s * 0.15, 0, Math.PI * 2); c.stroke();
        c.fillStyle = '#fff'; c.fillRect(s * 0.44, s * 0.46, s * 0.12, s * 0.11);
        c.beginPath(); c.arc(s / 2, s * 0.46, s * 0.055, Math.PI, 0); c.fill();
    },
    'AM': (c, s) => triH(c, s, '#d90012', '#0033a0', '#f2a800'),
    'AZ': (c, s) => {
        triH(c, s, '#00b5e2', '#ef3340', '#509e2f');
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 0.47, s * 0.5, s * 0.125, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ef3340'; c.beginPath(); c.arc(s * 0.51, s * 0.5, s * 0.1, 0, Math.PI * 2); c.fill();
        drawStar(c, s * 0.61, s * 0.5, 8, s * 0.068, s * 0.03, 0, '#fff');
    },
    'GE': (c, s) => {
        c.fillStyle = '#fff'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#ff0000'; c.fillRect(s * 0.42, 0, s * 0.16, s); c.fillRect(0, s * 0.42, s, s * 0.16);
        [[0.22, 0.22], [0.78, 0.22], [0.22, 0.78], [0.78, 0.78]].forEach(([x, y]) => {
            c.fillRect(s * x - s * 0.025, s * y - s * 0.085, s * 0.05, s * 0.17);
            c.fillRect(s * x - s * 0.085, s * y - s * 0.025, s * 0.17, s * 0.05);
        });
    },
    'KG': (c, s) => {
        c.fillStyle = '#e8112d'; c.fillRect(0, 0, s, s);
        drawStar(c, s / 2, s / 2, 16, s * 0.28, s * 0.16, 0, '#ffef00');
        c.fillStyle = '#e8112d'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.145, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#ffef00'; c.lineWidth = s * 0.028;
        c.beginPath(); c.arc(s / 2, s / 2, s * 0.145, 0, Math.PI * 2); c.stroke();
        c.beginPath(); c.moveTo(s * 0.39, s * 0.42); c.quadraticCurveTo(s * 0.5, s * 0.54, s * 0.61, s * 0.42); c.stroke();
        c.beginPath(); c.moveTo(s * 0.39, s * 0.58); c.quadraticCurveTo(s * 0.5, s * 0.46, s * 0.61, s * 0.58); c.stroke();
    },
    'PS': (c, s) => {
        triH(c, s, '#000', '#fff', '#007a3d');
        c.fillStyle = '#ce1126'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.46, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
    },
    'SY': (c, s) => {
        triH(c, s, '#007a3d', '#fff', '#000');
        [0.27, 0.5, 0.73].forEach(x => drawStar(c, s * x, s * 0.5, 5, s * 0.095, s * 0.04, -Math.PI / 2, '#ce1126'));
    },
    'TJ': (c, s) => {
        stripesH(c, s, ['#cc0000', '#cc0000', '#fff', '#fff', '#fff', '#006600', '#006600']);
        c.fillStyle = '#f8c300'; c.fillRect(s * 0.43, s * 0.47, s * 0.14, s * 0.11);
        c.beginPath(); c.arc(s * 0.5, s * 0.47, s * 0.05, Math.PI, 0); c.fill();
        for (let i = 0; i < 7; i++) {
            const a = Math.PI * 1.12 + i * 0.25;
            drawStar(c, s * 0.5 + Math.cos(a) * s * 0.15, s * 0.47 + Math.sin(a) * s * 0.11, 5, s * 0.025, s * 0.011, -Math.PI / 2, '#f8c300');
        }
    },
    'TM': (c, s) => {
        c.fillStyle = '#28ae66'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#d22630'; c.fillRect(s * 0.16, 0, s * 0.17, s);
        for (let i = 0; i < 5; i++) {
            c.fillStyle = '#facc15';
            c.beginPath(); c.moveTo(s * 0.245, s * (0.06 + i * 0.2)); c.lineTo(s * 0.3, s * (0.12 + i * 0.2));
            c.lineTo(s * 0.245, s * (0.18 + i * 0.2)); c.lineTo(s * 0.19, s * (0.12 + i * 0.2)); c.closePath(); c.fill();
        }
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 0.62, s * 0.34, s * 0.14, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#28ae66'; c.beginPath(); c.arc(s * 0.57, s * 0.32, s * 0.125, 0, Math.PI * 2); c.fill();
        [[0.46, 0.28], [0.51, 0.22], [0.51, 0.34], [0.46, 0.4], [0.56, 0.28]].forEach(([x, y]) => drawStar(c, s * x, s * y, 5, s * 0.032, s * 0.014, -Math.PI / 2, '#fff'));
    },
    'YE': (c, s) => triH(c, s, '#ce1126', '#fff', '#000'),
    'BA': (c, s) => {
        c.fillStyle = '#002395'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#fecb00'; c.beginPath(); c.moveTo(s * 0.26, 0); c.lineTo(s * 0.84, 0); c.lineTo(s * 0.84, s); c.closePath(); c.fill();
        for (let i = 0; i < 7; i++) drawStar(c, s * (0.18 + i * 0.092), s * (0.06 + i * 0.145), 5, s * 0.065, s * 0.028, -Math.PI / 2, '#fff');
    },
    'MD': (c, s) => {
        triV(c, s, '#0046ae', '#ffd200', '#cc092f');
        c.fillStyle = '#78350f'; c.beginPath(); c.ellipse(s / 2, s / 2, s * 0.1, s * 0.16, 0, 0, Math.PI * 2); c.fill();
        drawShieldPath(c, s / 2, s * 0.52, s * 0.11, s * 0.14); c.fillStyle = '#cc092f'; c.fill();
    },
    'ME': (c, s) => {
        c.fillStyle = '#d4af37'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#c40308'; c.fillRect(s * 0.08, s * 0.08, s * 0.84, s * 0.84);
        c.fillStyle = '#d4af37'; c.beginPath(); c.arc(s * 0.5, s * 0.5, s * 0.22, 0, Math.PI * 2); c.fill();
        drawShieldPath(c, s / 2, s * 0.52, s * 0.18, s * 0.22); c.fillStyle = '#1d4ed8'; c.fill();
        c.fillStyle = '#15803d'; c.fillRect(s * 0.42, s * 0.56, s * 0.16, s * 0.06);
    },
    'MK': (c, s) => {
        c.fillStyle = '#d20000'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#ffe600';
        for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4;
            c.beginPath(); c.moveTo(s / 2, s / 2);
            c.lineTo(s / 2 + Math.cos(a - 0.11) * s, s / 2 + Math.sin(a - 0.11) * s);
            c.lineTo(s / 2 + Math.cos(a + 0.11) * s, s / 2 + Math.sin(a + 0.11) * s);
            c.closePath(); c.fill();
        }
        c.fillStyle = '#d20000'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.22, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffe600'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.165, 0, Math.PI * 2); c.fill();
    },
    'XK': (c, s) => {
        c.fillStyle = '#244aa5'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#d0a650'; c.beginPath();
        c.moveTo(s * 0.5, s * 0.34); c.lineTo(s * 0.68, s * 0.48); c.lineTo(s * 0.62, s * 0.68);
        c.lineTo(s * 0.44, s * 0.74); c.lineTo(s * 0.32, s * 0.58); c.lineTo(s * 0.38, s * 0.42); c.closePath(); c.fill();
        for (let i = 0; i < 6; i++) {
            const a = Math.PI * 1.18 + i * 0.16;
            drawStar(c, s / 2 + Math.cos(a) * s * 0.36, s * 0.56 + Math.sin(a) * s * 0.38, 5, s * 0.042, s * 0.018, -Math.PI / 2, '#fff');
        }
    },
    'AG': (c, s) => {
        c.fillStyle = '#ce1126'; c.fillRect(0, 0, s, s);
        c.save(); c.beginPath(); c.moveTo(0, 0); c.lineTo(s, 0); c.lineTo(s / 2, s); c.closePath(); c.clip();
        c.fillStyle = '#000'; c.fillRect(0, 0, s, s * 0.4);
        drawStar(c, s / 2, s * 0.4, 12, s * 0.2, s * 0.09, 0, '#fcd116');
        c.fillStyle = '#0072c6'; c.fillRect(0, s * 0.4, s, s * 0.2);
        c.fillStyle = '#fff'; c.fillRect(0, s * 0.6, s, s * 0.4);
        c.restore();
    },
    'BS': (c, s) => {
        triH(c, s, '#00778b', '#ffc72c', '#00778b');
        c.fillStyle = '#000'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.48, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
    },
    'BZ': (c, s) => {
        c.fillStyle = '#003f87'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#ce1126'; c.fillRect(0, 0, s, s * 0.13); c.fillRect(0, s * 0.87, s, s * 0.13);
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.24, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#15803d'; c.lineWidth = s * 0.045; c.beginPath(); c.arc(s / 2, s / 2, s * 0.18, 0, Math.PI * 2); c.stroke();
        drawShieldPath(c, s / 2, s / 2, s * 0.18, s * 0.2); c.fillStyle = '#facc15'; c.fill();
    },
    'DM': (c, s) => {
        c.fillStyle = '#006b3f'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#fcd116'; c.fillRect(s * 0.4, 0, s * 0.2, s); c.fillRect(0, s * 0.4, s, s * 0.2);
        c.fillStyle = '#000'; c.fillRect(s * 0.465, 0, s * 0.07, s); c.fillRect(0, s * 0.465, s, s * 0.07);
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.06, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#d41c30'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.23, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 10; i++) {
            const a = i * Math.PI * 2 / 10;
            drawStar(c, s / 2 + Math.cos(a) * s * 0.175, s / 2 + Math.sin(a) * s * 0.175, 5, s * 0.032, s * 0.014, -Math.PI / 2, '#006b3f');
        }
        c.fillStyle = '#7e22ce'; c.beginPath(); c.ellipse(s / 2, s / 2, s * 0.07, s * 0.1, 0, 0, Math.PI * 2); c.fill();
    },
    'GD': (c, s) => {
        c.fillStyle = '#ce1126'; c.fillRect(0, 0, s, s);
        const p = s * 0.14;
        c.save(); c.beginPath(); c.rect(p, p, s - 2 * p, s - 2 * p); c.clip();
        c.fillStyle = '#fcd116'; c.fillRect(p, p, s - 2 * p, s - 2 * p);
        c.fillStyle = '#007a5e';
        c.beginPath(); c.moveTo(p, p); c.lineTo(s / 2, s / 2); c.lineTo(p, s - p); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(s - p, p); c.lineTo(s / 2, s / 2); c.lineTo(s - p, s - p); c.closePath(); c.fill();
        c.restore();
        [0.32, 0.5, 0.68].forEach(x => {
            drawStar(c, s * x, s * 0.07, 5, s * 0.042, s * 0.018, -Math.PI / 2, '#fcd116');
            drawStar(c, s * x, s * 0.93, 5, s * 0.042, s * 0.018, -Math.PI / 2, '#fcd116');
        });
        c.fillStyle = '#ce1126'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.14, 0, Math.PI * 2); c.fill();
        drawStar(c, s / 2, s / 2, 5, s * 0.11, s * 0.045, -Math.PI / 2, '#fcd116');
        c.fillStyle = '#fcd116'; c.beginPath(); c.ellipse(s * 0.27, s / 2, s * 0.055, s * 0.038, 0.4, 0, Math.PI * 2); c.fill();
    },
    'GT': (c, s) => {
        triV(c, s, '#4997d0', '#fff', '#4997d0');
        c.strokeStyle = '#15803d'; c.lineWidth = 3; c.beginPath(); c.arc(s / 2, s / 2, s * 0.11, 0.2, Math.PI - 0.2); c.stroke();
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.055, 0, Math.PI * 2); c.fill();
    },
    'GY': (c, s) => {
        c.fillStyle = '#009e49'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        c.fillStyle = '#fcd116'; c.beginPath(); c.moveTo(0, s * 0.08); c.lineTo(s * 0.88, s / 2); c.lineTo(0, s * 0.92); c.closePath(); c.fill();
        c.fillStyle = '#000'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.5, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        c.fillStyle = '#ce1126'; c.beginPath(); c.moveTo(0, s * 0.1); c.lineTo(s * 0.42, s / 2); c.lineTo(0, s * 0.9); c.closePath(); c.fill();
    },
    'HN': (c, s) => {
        triH(c, s, '#00bce4', '#fff', '#00bce4');
        [[0.35, 0.43], [0.65, 0.43], [0.5, 0.5], [0.35, 0.57], [0.65, 0.57]].forEach(([x, y]) => {
            drawStar(c, s * x, s * y, 5, s * 0.042, s * 0.018, -Math.PI / 2, '#00bce4');
        });
    },
    'KN': (c, s) => {
        c.fillStyle = '#009e49'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#ce1126'; c.beginPath(); c.moveTo(s, 0); c.lineTo(s, s); c.lineTo(0, s); c.closePath(); c.fill();
        c.strokeStyle = '#fcd116'; c.lineWidth = s * 0.34; c.beginPath(); c.moveTo(0, s); c.lineTo(s, 0); c.stroke();
        c.strokeStyle = '#000'; c.lineWidth = s * 0.23; c.beginPath(); c.moveTo(0, s); c.lineTo(s, 0); c.stroke();
        drawStar(c, s * 0.32, s * 0.68, 5, s * 0.09, s * 0.038, -0.5, '#fff');
        drawStar(c, s * 0.68, s * 0.32, 5, s * 0.09, s * 0.038, -0.5, '#fff');
    },
    'LC': (c, s) => {
        c.fillStyle = '#66ccff'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(s / 2, s * 0.16); c.lineTo(s * 0.72, s * 0.84); c.lineTo(s * 0.28, s * 0.84); c.closePath(); c.fill();
        c.fillStyle = '#000'; c.beginPath(); c.moveTo(s / 2, s * 0.26); c.lineTo(s * 0.68, s * 0.84); c.lineTo(s * 0.32, s * 0.84); c.closePath(); c.fill();
        c.fillStyle = '#fcd116'; c.beginPath(); c.moveTo(s / 2, s * 0.52); c.lineTo(s * 0.72, s * 0.84); c.lineTo(s * 0.28, s * 0.84); c.closePath(); c.fill();
    },
    'NI': (c, s) => {
        triH(c, s, '#0067c6', '#fff', '#0067c6');
        c.strokeStyle = '#facc15'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(s / 2, s * 0.4); c.lineTo(s * 0.41, s * 0.58); c.lineTo(s * 0.59, s * 0.58); c.closePath(); c.stroke();
    },
    'SR': (c, s) => {
        stripesH(c, s, ['#377e3f', '#fff', '#b40a2d', '#b40a2d', '#fff', '#377e3f']);
        drawStar(c, s / 2, s / 2, 5, s * 0.16, s * 0.065, -Math.PI / 2, '#ecc81d');
    },
    'SV': (c, s) => {
        triH(c, s, '#0f47af', '#fff', '#0f47af');
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.095, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#15803d'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.05, 0, Math.PI * 2); c.fill();
    },
    'TT': (c, s) => {
        c.fillStyle = '#da1a35'; c.fillRect(0, 0, s, s);
        c.strokeStyle = '#fff'; c.lineWidth = s * 0.3; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.stroke();
        c.strokeStyle = '#000'; c.lineWidth = s * 0.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.stroke();
    },
    'VC': (c, s) => {
        c.fillStyle = '#0072c6'; c.fillRect(0, 0, s * 0.26, s);
        c.fillStyle = '#fcd116'; c.fillRect(s * 0.26, 0, s * 0.48, s);
        c.fillStyle = '#009e60'; c.fillRect(s * 0.74, 0, s * 0.26, s);
        [[0.4, 0.44], [0.6, 0.44], [0.5, 0.62]].forEach(([x, y]) => {
            c.beginPath(); c.moveTo(s * x, s * (y - 0.1)); c.lineTo(s * (x + 0.065), s * y);
            c.lineTo(s * x, s * (y + 0.1)); c.lineTo(s * (x - 0.065), s * y); c.closePath(); c.fill();
        });
    },
    'NR': (c, s) => {
        c.fillStyle = '#002b7f'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#ffc61e'; c.fillRect(0, s * 0.45, s, s * 0.1);
        drawStar(c, s * 0.28, s * 0.72, 12, s * 0.13, s * 0.06, 0, '#fff');
    },
    'SB': (c, s) => {
        c.fillStyle = '#0051ba'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#215b33'; c.beginPath(); c.moveTo(s, 0); c.lineTo(s, s); c.lineTo(0, s); c.closePath(); c.fill();
        c.strokeStyle = '#fcd116'; c.lineWidth = s * 0.12; c.beginPath(); c.moveTo(0, s); c.lineTo(s, 0); c.stroke();
        [[0.18, 0.18], [0.38, 0.18], [0.28, 0.28], [0.18, 0.38], [0.38, 0.38]].forEach(([x, y]) => drawStar(c, s * x, s * y, 5, s * 0.055, s * 0.024, -Math.PI / 2, '#fff'));
    },
    'TV': (c, s) => {
        c.fillStyle = '#009cde'; c.fillRect(0, 0, s, s);
        drawUnionJack(c, 0, 0, s * 0.52, s * 0.48);
        [[0.58, 0.78], [0.64, 0.65], [0.7, 0.72], [0.76, 0.56], [0.8, 0.66], [0.86, 0.44], [0.84, 0.28], [0.66, 0.38], [0.74, 0.2]].forEach(([x, y]) => {
            drawStar(c, s * x, s * y, 5, s * 0.052, s * 0.022, -Math.PI / 2, '#ffde00');
        });
    },
    'VU': (c, s) => {
        biH(c, s, '#d21034', '#009543');
        c.fillStyle = '#000'; c.fillRect(0, s * 0.43, s, s * 0.14);
        c.fillStyle = '#fdce12'; c.fillRect(0, s * 0.47, s, s * 0.06);
        c.fillStyle = '#000'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.52, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        c.strokeStyle = '#fdce12'; c.lineWidth = s * 0.055; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.52, s / 2); c.lineTo(0, s); c.stroke();
        c.beginPath(); c.arc(s * 0.2, s / 2, s * 0.1, 0.2, Math.PI * 1.85); c.lineWidth = s * 0.032; c.stroke();
    },
    'BF': (c, s) => { biH(c, s, '#ef2b2d', '#009e49'); drawStar(c, s / 2, s / 2, 5, s * 0.15, s * 0.062, -Math.PI / 2, '#fcd116'); },
    'BI': (c, s) => {
        c.fillStyle = '#1eb53a'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#ce1126';
        c.beginPath(); c.moveTo(0, 0); c.lineTo(s / 2, s / 2); c.lineTo(s, 0); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(0, s); c.lineTo(s / 2, s / 2); c.lineTo(s, s); c.closePath(); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = s * 0.13;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.moveTo(s, 0); c.lineTo(0, s); c.stroke();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.24, 0, Math.PI * 2); c.fill();
        [[0.5, 0.39], [0.41, 0.55], [0.59, 0.55]].forEach(([x, y]) => {
            drawStar(c, s * x, s * y, 6, s * 0.072, s * 0.038, 0, '#1eb53a');
            drawStar(c, s * x, s * y, 6, s * 0.056, s * 0.028, 0, '#ce1126');
        });
    },
    'BJ': (c, s) => { c.fillStyle = '#008751'; c.fillRect(0, 0, s * 0.4, s); c.fillStyle = '#fcd116'; c.fillRect(s * 0.4, 0, s * 0.6, s / 2); c.fillStyle = '#e8112d'; c.fillRect(s * 0.4, s / 2, s * 0.6, s / 2); },
    'BW': (c, s) => { c.fillStyle = '#6da9d2'; c.fillRect(0, 0, s, s); c.fillStyle = '#fff'; c.fillRect(0, s * 0.37, s, s * 0.26); c.fillStyle = '#000'; c.fillRect(0, s * 0.41, s, s * 0.18); },
    'CF': (c, s) => {
        stripesH(c, s, ['#003082', '#fff', '#289728', '#ffce00']);
        c.fillStyle = '#d21034'; c.fillRect(s * 0.42, 0, s * 0.16, s);
        drawStar(c, s * 0.22, s * 0.135, 5, s * 0.08, s * 0.034, -Math.PI / 2, '#ffce00');
    },
    'CG': (c, s) => {
        c.fillStyle = '#009543'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#dc241f'; c.beginPath(); c.moveTo(s, 0); c.lineTo(s, s); c.lineTo(0, s); c.closePath(); c.fill();
        c.strokeStyle = '#fbde4a'; c.lineWidth = s * 0.36; c.beginPath(); c.moveTo(0, s); c.lineTo(s, 0); c.stroke();
    },
    'CV': (c, s) => {
        c.fillStyle = '#003893'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#fff'; c.fillRect(0, s * 0.56, s, s * 0.22);
        c.fillStyle = '#cf2027'; c.fillRect(0, s * 0.635, s, s * 0.07);
        for (let i = 0; i < 10; i++) {
            const a = i * Math.PI * 2 / 10;
            drawStar(c, s * 0.42 + Math.cos(a) * s * 0.22, s * 0.67 + Math.sin(a) * s * 0.22, 5, s * 0.036, s * 0.015, -Math.PI / 2, '#f7d116');
        }
    },
    'DJ': (c, s) => {
        biH(c, s, '#6ab2e7', '#12ad2b');
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.52, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        drawStar(c, s * 0.19, s / 2, 5, s * 0.11, s * 0.045, -Math.PI / 2, '#d7141a');
    },
    'ER': (c, s) => {
        biH(c, s, '#12ad2b', '#4189dd');
        c.fillStyle = '#ea0437'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        c.strokeStyle = '#ffc726'; c.lineWidth = s * 0.038; c.beginPath(); c.arc(s * 0.26, s / 2, s * 0.14, 0, Math.PI * 2); c.stroke();
        c.fillStyle = '#ffc726'; c.fillRect(s * 0.245, s * 0.38, s * 0.03, s * 0.24);
    },
    'GA': (c, s) => triH(c, s, '#009e60', '#fcd116', '#3a75c4'),
    'GM': (c, s) => {
        c.fillStyle = '#ce1126'; c.fillRect(0, 0, s, s * 0.33);
        c.fillStyle = '#fff'; c.fillRect(0, s * 0.33, s, s * 0.34);
        c.fillStyle = '#0c1c8c'; c.fillRect(0, s * 0.39, s, s * 0.22);
        c.fillStyle = '#3a7728'; c.fillRect(0, s * 0.67, s, s * 0.33);
    },
    'GN': (c, s) => triV(c, s, '#ce1126', '#fcd116', '#009460'),
    'GQ': (c, s) => {
        triH(c, s, '#3e9a00', '#fff', '#e32118');
        c.fillStyle = '#0073ce'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.34, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        drawShieldPath(c, s * 0.52, s / 2, s * 0.13, s * 0.16); c.fillStyle = '#cbd5e1'; c.fill();
        c.fillStyle = '#15803d'; c.beginPath(); c.arc(s * 0.52, s * 0.48, s * 0.045, 0, Math.PI * 2); c.fill();
    },
    'GW': (c, s) => {
        c.fillStyle = '#ce1126'; c.fillRect(0, 0, s * 0.4, s);
        c.fillStyle = '#fcd116'; c.fillRect(s * 0.4, 0, s * 0.6, s / 2);
        c.fillStyle = '#009e49'; c.fillRect(s * 0.4, s / 2, s * 0.6, s / 2);
        drawStar(c, s * 0.22, s / 2, 5, s * 0.12, s * 0.05, -Math.PI / 2, '#000');
    },
    'KM': (c, s) => {
        stripesH(c, s, ['#ffc61e', '#fff', '#ce1126', '#3a75c4']);
        c.fillStyle = '#3d8e33'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.52, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 0.21, s / 2, s * 0.13, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#3d8e33'; c.beginPath(); c.arc(s * 0.255, s / 2, s * 0.115, 0, Math.PI * 2); c.fill();
        [0.41, 0.47, 0.53, 0.59].forEach(y => drawStar(c, s * 0.26, s * y, 5, s * 0.025, s * 0.011, -Math.PI / 2, '#fff'));
    },
    'LR': (c, s) => {
        for (let i = 0; i < 11; i++) { c.fillStyle = i % 2 === 0 ? '#bf0a30' : '#fff'; c.fillRect(0, i * s / 11, s, s / 11 + 1); }
        c.fillStyle = '#002868'; c.fillRect(0, 0, s * 0.46, s * 5 / 11);
        drawStar(c, s * 0.24, s * 0.24, 5, s * 0.12, s * 0.05, -Math.PI / 2, '#fff');
    },
    'LS': (c, s) => {
        triH(c, s, '#00209f', '#fff', '#009543');
        c.fillStyle = '#000';
        c.beginPath(); c.moveTo(s / 2, s * 0.37); c.lineTo(s * 0.39, s * 0.61); c.lineTo(s * 0.61, s * 0.61); c.closePath(); c.fill();
        c.strokeStyle = '#000'; c.lineWidth = s * 0.022; c.beginPath(); c.arc(s / 2, s * 0.41, s * 0.032, Math.PI, 0); c.stroke();
    },
    'LY': (c, s) => {
        stripesH(c, s, ['#e70013', '#000', '#000', '#239e46']);
        drawCrescentStar(c, s * 0.46, s / 2, s * 0.14, '#000', '#fff', '#fff');
    },
    'MG': (c, s) => { c.fillStyle = '#fff'; c.fillRect(0, 0, s * 0.38, s); c.fillStyle = '#fc3d32'; c.fillRect(s * 0.38, 0, s * 0.62, s / 2); c.fillStyle = '#007e3a'; c.fillRect(s * 0.38, s / 2, s * 0.62, s / 2); },
    'ML': (c, s) => triV(c, s, '#14b53a', '#fcd116', '#ce1126'),
    'MR': (c, s) => {
        c.fillStyle = '#00a95c'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#d01c1f'; c.fillRect(0, 0, s, s * 0.17); c.fillRect(0, s * 0.83, s, s * 0.17);
        c.fillStyle = '#ffd700'; c.beginPath(); c.arc(s / 2, s * 0.5, s * 0.22, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#00a95c'; c.beginPath(); c.arc(s / 2, s * 0.42, s * 0.2, 0, Math.PI * 2); c.fill();
        drawStar(c, s / 2, s * 0.36, 5, s * 0.085, s * 0.036, -Math.PI / 2, '#ffd700');
    },
    'MU': (c, s) => stripesH(c, s, ['#ea2839', '#1a206d', '#ffd500', '#00a551']),
    'MW': (c, s) => {
        triH(c, s, '#000', '#ce1126', '#339e35');
        drawStar(c, s / 2, s * 0.34, 16, s * 0.21, s * 0.12, 0, '#ce1126');
        c.fillStyle = '#ce1126'; c.fillRect(0, s / 3, s, s / 3 + 1);
    },
    'NA': (c, s) => {
        c.fillStyle = '#003580'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#009543'; c.beginPath(); c.moveTo(s, 0); c.lineTo(s, s); c.lineTo(0, s); c.closePath(); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = s * 0.28; c.beginPath(); c.moveTo(0, s); c.lineTo(s, 0); c.stroke();
        c.strokeStyle = '#d21034'; c.lineWidth = s * 0.18; c.beginPath(); c.moveTo(0, s); c.lineTo(s, 0); c.stroke();
        drawStar(c, s * 0.24, s * 0.26, 12, s * 0.13, s * 0.068, 0, '#ffce00');
    },
    'NE': (c, s) => { triH(c, s, '#e05206', '#fff', '#0db02b'); c.fillStyle = '#e05206'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.125, 0, Math.PI * 2); c.fill(); },
    'RW': (c, s) => {
        stripesH(c, s, ['#00a1de', '#00a1de', '#fad201', '#20603d']);
        drawStar(c, s * 0.72, s * 0.26, 12, s * 0.13, s * 0.065, 0, '#e5be01');
    },
    'SC': (c, s) => {
        c.fillStyle = '#007a3d'; c.fillRect(0, 0, s, s);
        const tri = (x1, y1, x2, y2, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, s); c.lineTo(x1, y1); c.lineTo(x2, y2); c.closePath(); c.fill(); };
        tri(0, 0, s * 0.4, 0, '#003f87');
        tri(s * 0.4, 0, s * 0.88, 0, '#fcd856');
        tri(s * 0.88, 0, s, s * 0.34, '#d62828');
        tri(s, s * 0.34, s, s * 0.68, '#fff');
    },
    'SD': (c, s) => { triH(c, s, '#d21034', '#fff', '#000'); c.fillStyle = '#007229'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.46, s / 2); c.lineTo(0, s); c.closePath(); c.fill(); },
    'SL': (c, s) => triH(c, s, '#1eb53a', '#fff', '#0072c6'),
    'SO': (c, s) => { c.fillStyle = '#4189dd'; c.fillRect(0, 0, s, s); drawStar(c, s / 2, s / 2, 5, s * 0.24, s * 0.1, -Math.PI / 2, '#fff'); },
    'SS': (c, s) => {
        stripesH(c, s, ['#000', '#000', '#fff', '#da121a', '#da121a', '#fff', '#078930', '#078930']);
        c.fillStyle = '#0f47af'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.48, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        drawStar(c, s * 0.19, s / 2, 5, s * 0.11, s * 0.045, -0.35, '#fcdd09');
    },
    'ST': (c, s) => {
        stripesH(c, s, ['#12ad2b', '#ffce00', '#ffce00', '#12ad2b']);
        c.fillStyle = '#d21034'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.38, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        drawStar(c, s * 0.56, s / 2, 5, s * 0.088, s * 0.036, -Math.PI / 2, '#000');
        drawStar(c, s * 0.76, s / 2, 5, s * 0.088, s * 0.036, -Math.PI / 2, '#000');
    },
    'SZ': (c, s) => {
        stripesH(c, s, ['#3e5eb9', '#3e5eb9', '#ffd900', '#b10c0c', '#b10c0c', '#b10c0c', '#ffd900', '#3e5eb9', '#3e5eb9']);
        c.strokeStyle = '#ffd900'; c.lineWidth = s * 0.025; c.beginPath(); c.moveTo(s * 0.24, s / 2); c.lineTo(s * 0.76, s / 2); c.stroke();
        c.save(); c.beginPath(); c.ellipse(s / 2, s / 2, s * 0.22, s * 0.12, 0, 0, Math.PI * 2); c.clip();
        c.fillStyle = '#000'; c.fillRect(s * 0.28, s * 0.38, s * 0.22, s * 0.24);
        c.fillStyle = '#fff'; c.fillRect(s * 0.5, s * 0.38, s * 0.22, s * 0.24);
        c.restore();
    },
    'TD': (c, s) => triV(c, s, '#002664', '#fecb00', '#c60c30'),
    'TG': (c, s) => {
        stripesH(c, s, ['#006a4e', '#ffce00', '#006a4e', '#ffce00', '#006a4e']);
        c.fillStyle = '#d21034'; c.fillRect(0, 0, s * 0.44, s * 0.6);
        drawStar(c, s * 0.22, s * 0.3, 5, s * 0.12, s * 0.05, -Math.PI / 2, '#fff');
    },
    'ZM': (c, s) => {
        c.fillStyle = '#198a00'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#de2010'; c.fillRect(s * 0.62, s * 0.52, s * 0.126, s * 0.48);
        c.fillStyle = '#000'; c.fillRect(s * 0.746, s * 0.52, s * 0.126, s * 0.48);
        c.fillStyle = '#ef7d00'; c.fillRect(s * 0.872, s * 0.52, s * 0.128, s * 0.48);
        c.fillStyle = '#ef7d00'; c.beginPath(); c.ellipse(s * 0.78, s * 0.38, s * 0.14, s * 0.045, -0.1, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(s * 0.78, s * 0.36, s * 0.045, 0, Math.PI * 2); c.fill();
    },

    // === 全部高精細海外領土（所有 drawEnsign 回呼嚴格使用 cc） ===
    'HK': (c, s) => {
        c.fillStyle = '#de2910'; c.fillRect(0, 0, s, s);
        c.save(); c.translate(s / 2, s / 2);
        for (let i = 0; i < 5; i++) {
            c.save(); c.rotate(i * Math.PI * 2 / 5);
            c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 0.18, -s * 0.16, 0, -s * 0.3); c.quadraticCurveTo(-s * 0.12, -s * 0.18, 0, 0); c.fill();
            drawStar(c, 0, -s * 0.19, 5, s * 0.025, s * 0.01, 0, '#de2910');
            c.restore();
        }
        c.restore();
    },
    'MO': (c, s) => {
        c.fillStyle = '#00785e'; c.fillRect(0, 0, s, s);
        for (let i = 0; i < 5; i++) {
            const a = -Math.PI * 0.8 + i * 0.4;
            drawStar(c, s / 2 + Math.cos(a) * s * 0.26, s * 0.44 + Math.sin(a) * s * 0.22, 5, i === 2 ? s * 0.05 : s * 0.032, s * 0.015, -Math.PI / 2, '#ffde00');
        }
        c.fillStyle = '#fff';
        c.beginPath(); c.ellipse(s * 0.5, s * 0.5, s * 0.08, s * 0.17, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(s * 0.36, s * 0.56, s * 0.13, s * 0.07, -0.4, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(s * 0.64, s * 0.56, s * 0.13, s * 0.07, 0.4, 0, Math.PI * 2); c.fill();
        c.fillRect(s * 0.24, s * 0.68, s * 0.52, s * 0.03);
        c.fillStyle = '#00785e'; c.fillRect(s * 0.46, s * 0.68, s * 0.08, s * 0.03);
    },
    'CX': (c, s) => {
        c.fillStyle = '#0021ad'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#1c8a42'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, 0); c.lineTo(s, s); c.closePath(); c.fill();
        drawSouthernCross(c, s * 0.27, s * 0.68, s * 0.16, '#fff', false);
        c.fillStyle = '#ffc639'; c.beginPath(); c.arc(s * 0.5, s * 0.5, s * 0.14, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#1c8a42'; c.beginPath(); c.ellipse(s * 0.5, s * 0.5, s * 0.09, s * 0.055, -0.25, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#ffc639'; c.lineWidth = 4; c.beginPath(); c.arc(s * 0.72, s * 0.26, s * 0.09, Math.PI * 0.9, Math.PI * 1.9); c.stroke();
    },
    'CC': (c, s) => {
        c.fillStyle = '#008000'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(s * 0.24, s * 0.26, s * 0.14, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#78350f'; c.fillRect(s * 0.225, s * 0.22, s * 0.03, s * 0.14);
        c.fillStyle = '#15803d'; c.beginPath(); c.ellipse(s * 0.24, s * 0.22, s * 0.09, s * 0.035, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(s * 0.49, s * 0.54, s * 0.18, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#008000'; c.beginPath(); c.arc(s * 0.55, s * 0.54, s * 0.16, 0, Math.PI * 2); c.fill();
        drawSouthernCross(c, s * 0.78, s * 0.5, s * 0.14, '#facc15', true);
    },
    'PR': (c, s) => {
        stripesH(c, s, ['#ed0000', '#fff', '#ed0000', '#fff', '#ed0000']);
        c.fillStyle = '#0050f0'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.48, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
        drawStar(c, s * 0.18, s / 2, 5, s * 0.11, s * 0.045, -Math.PI / 2, '#fff');
    },
    'GU': (c, s) => {
        c.fillStyle = '#003594'; c.fillRect(0, 0, s, s);
        c.strokeStyle = '#ce1126'; c.lineWidth = s * 0.06; c.strokeRect(s * 0.03, s * 0.03, s * 0.94, s * 0.94);
        c.fillStyle = '#38bdf8'; c.beginPath(); c.moveTo(s / 2, s * 0.24); c.quadraticCurveTo(s * 0.68, s / 2, s / 2, s * 0.76); c.quadraticCurveTo(s * 0.32, s / 2, s / 2, s * 0.24); c.fill();
        c.strokeStyle = '#dc2626'; c.lineWidth = 3; c.stroke();
        c.fillStyle = '#eab308'; c.fillRect(s * 0.37, s * 0.56, s * 0.26, s * 0.1);
        c.fillStyle = '#15803d'; c.fillRect(s * 0.48, s * 0.38, s * 0.04, s * 0.22);
    },
    'VI': (c, s) => {
        c.fillStyle = '#fff'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#facc15'; c.beginPath(); c.ellipse(s / 2, s / 2, s * 0.16, s * 0.22, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#1d4ed8'; c.font = `900 ${s * 0.24}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText('V', s * 0.22, s * 0.52); c.fillText('I', s * 0.78, s * 0.52);
    },
    'AS': (c, s) => {
        c.fillStyle = '#002868'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(s, 0); c.lineTo(0, s / 2); c.lineTo(s, s); c.closePath(); c.fill();
        c.strokeStyle = '#bf0a30'; c.lineWidth = s * 0.06; c.stroke();
        c.fillStyle = '#78350f'; c.beginPath(); c.ellipse(s * 0.68, s * 0.48, s * 0.14, s * 0.09, 0, 0, Math.PI * 2); c.fill();
    },
    'MP': (c, s) => {
        c.fillStyle = '#0072c6'; c.fillRect(0, 0, s, s);
        c.strokeStyle = '#fff'; c.lineWidth = s * 0.065; c.beginPath(); c.arc(s / 2, s / 2, s * 0.27, 0, Math.PI * 2); c.stroke();
        c.fillStyle = '#cbd5e1'; c.fillRect(s * 0.42, s * 0.38, s * 0.16, s * 0.28);
        drawStar(c, s / 2, s / 2, 5, s * 0.13, s * 0.05, -Math.PI / 2, '#fff');
    },
    'BM': (c, s) => drawEnsign(c, s, '#cf142b', (cc, ex, ey, er) => {
        drawShieldPath(cc, ex, ey, er * 1.35, er * 1.55); cc.fillStyle = '#fff'; cc.fill(); cc.strokeStyle = '#000'; cc.lineWidth = 1.5; cc.stroke();
        cc.fillStyle = '#15803d'; cc.fillRect(ex - er * 0.56, ey + er * 0.32, er * 1.12, er * 0.26);
        cc.fillStyle = '#dc2626'; cc.beginPath(); cc.arc(ex, ey - er * 0.05, er * 0.34, 0, Math.PI * 2); cc.fill();
    }),
    'KY': (c, s) => drawEnsign(c, s, '#012169', (cc, ex, ey, er) => {
        cc.fillStyle = '#fff'; cc.beginPath(); cc.arc(ex, ey, er * 0.9, 0, Math.PI * 2); cc.fill();
        drawShieldPath(cc, ex, ey, er * 1.15, er * 1.3); cc.fillStyle = '#0284c7'; cc.fill();
        cc.fillStyle = '#dc2626'; cc.fillRect(ex - er * 0.56, ey - er * 0.65, er * 1.12, er * 0.42);
        cc.fillStyle = '#15803d'; cc.beginPath(); cc.arc(ex, ey - er * 0.84, er * 0.22, 0, Math.PI * 2); cc.fill();
    }),
    'VG': (c, s) => drawEnsign(c, s, '#012169', (cc, ex, ey, er) => {
        drawShieldPath(cc, ex, ey, er * 1.38, er * 1.62);
        cc.fillStyle = '#15803d'; cc.fill(); cc.strokeStyle = '#facc15'; cc.lineWidth = 2; cc.stroke();
        cc.fillStyle = '#fff'; cc.fillRect(ex - er * 0.14, ey - er * 0.28, er * 0.28, er * 0.7);
        cc.fillStyle = '#facc15'; cc.beginPath(); cc.arc(ex, ey - er * 0.38, er * 0.13, 0, Math.PI * 2); cc.fill();
        for (let i = 0; i < 6; i++) {
            const side = i < 3 ? -1 : 1, row = i % 3;
            cc.fillStyle = '#facc15';
            cc.beginPath(); cc.arc(ex + side * er * 0.38, ey - er * 0.35 + row * er * 0.33, er * 0.09, 0, Math.PI * 2); cc.fill();
        }
    }),
    'FK': (c, s) => drawEnsign(c, s, '#012169', (cc, ex, ey, er) => {
        drawShieldPath(cc, ex, ey, er * 1.3, er * 1.5); cc.fillStyle = '#0284c7'; cc.fill(); cc.strokeStyle = '#fff'; cc.lineWidth = 1.6; cc.stroke();
        cc.fillStyle = '#15803d'; cc.fillRect(ex - er * 0.56, ey - er * 0.25, er * 1.12, er * 0.42);
        cc.fillStyle = '#fff'; cc.beginPath(); cc.ellipse(ex, ey - er * 0.22, er * 0.32, er * 0.18, 0, 0, Math.PI * 2); cc.fill();
    }),
    'IO': (c, s) => {
        for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 === 0 ? '#fff' : '#00247d'; c.fillRect(0, i * s / 12, s, s / 12 + 1); }
        drawUnionJack(c, 0, 0, s * 0.52, s * 0.5);
        c.fillStyle = '#15803d'; c.fillRect(s * 0.72, s * 0.35, s * 0.05, s * 0.38);
        c.fillStyle = '#facc15'; drawRoundedRect(c, s * 0.66, s * 0.55, s * 0.17, s * 0.1, 3); c.fill();
    },
    'TC': (c, s) => drawEnsign(c, s, '#012169', (cc, ex, ey, er) => {
        drawShieldPath(cc, ex, ey, er * 1.25, er * 1.45); cc.fillStyle = '#facc15'; cc.fill();
        cc.fillStyle = '#f472b6'; cc.beginPath(); cc.arc(ex - er * 0.22, ey - er * 0.15, er * 0.2, 0, Math.PI * 2); cc.fill();
        cc.fillStyle = '#dc2626'; cc.beginPath(); cc.arc(ex + er * 0.22, ey - er * 0.15, er * 0.16, 0, Math.PI * 2); cc.fill();
        cc.fillStyle = '#15803d'; cc.beginPath(); cc.ellipse(ex, ey + er * 0.25, er * 0.22, er * 0.16, 0, 0, Math.PI * 2); cc.fill();
    }),
    'AI': (c, s) => drawEnsign(c, s, '#012169', (cc, ex, ey, er) => {
        drawShieldPath(cc, ex, ey, er * 1.32, er * 1.52); cc.fillStyle = '#fff'; cc.fill();
        cc.fillStyle = '#38bdf8'; cc.fillRect(ex - er * 0.6, ey + er * 0.3, er * 1.2, er * 0.42);
        cc.strokeStyle = '#f97316'; cc.lineWidth = er * 0.2;
        for (let i = 0; i < 3; i++) {
            const a = -Math.PI / 2 + i * Math.PI * 2 / 3;
            cc.beginPath(); cc.arc(ex + Math.cos(a) * er * 0.22, ey - er * 0.05 + Math.sin(a) * er * 0.22, er * 0.14, a, a + 1.4); cc.stroke();
        }
    }),
    'MS': (c, s) => drawEnsign(c, s, '#012169', (cc, ex, ey, er) => {
        drawShieldPath(cc, ex, ey, er * 1.36, er * 1.6);
        cc.fillStyle = '#06b6d4'; cc.fill(); cc.strokeStyle = '#fff'; cc.lineWidth = 1.6; cc.stroke();
        cc.save(); cc.clip();
        cc.fillStyle = '#78350f'; cc.fillRect(ex - er, ey + er * 0.35, er * 2, er);
        cc.fillStyle = '#000'; cc.fillRect(ex - er * 0.35, ey - er * 0.55, er * 0.11, er * 0.96); cc.fillRect(ex - er * 0.56, ey - er * 0.3, er * 0.52, er * 0.11);
        cc.fillStyle = '#15803d'; cc.fillRect(ex + er * 0.02, ey - er * 0.28, er * 0.32, er * 0.68);
        cc.fillStyle = '#facc15'; cc.beginPath(); cc.moveTo(ex - er * 0.12, ey - er * 0.15); cc.lineTo(ex + er * 0.12, ey + er * 0.25); cc.lineTo(ex - er * 0.12, ey + er * 0.32); cc.closePath(); cc.fill();
        cc.restore();
    }),
    'SH': (c, s) => drawEnsign(c, s, '#012169', (cc, ex, ey, er) => {
        drawShieldPath(cc, ex, ey, er * 1.25, er * 1.45); cc.fillStyle = '#38bdf8'; cc.fill();
        cc.fillStyle = '#facc15'; cc.fillRect(ex - er * 0.6, ey - er * 0.72, er * 1.2, er * 0.45);
    }),
    'PN': (c, s) => drawEnsign(c, s, '#012169', (cc, ex, ey, er) => {
        drawShieldPath(cc, ex, ey, er * 1.25, er * 1.45); cc.fillStyle = '#15803d'; cc.fill(); cc.strokeStyle = '#facc15'; cc.lineWidth = 2; cc.stroke();
    }),
    'GS': (c, s) => drawEnsign(c, s, '#012169', (cc, ex, ey, er) => {
        drawShieldPath(cc, ex, ey, er * 1.3, er * 1.5); cc.fillStyle = '#fff'; cc.fill(); cc.strokeStyle = '#38bdf8'; cc.lineWidth = 1.5; cc.stroke();
        cc.fillStyle = '#15803d'; cc.beginPath(); cc.moveTo(ex, ey - er * 0.68); cc.lineTo(ex - er * 0.56, ey + er * 0.42); cc.lineTo(ex + er * 0.56, ey + er * 0.42); cc.closePath(); cc.fill();
        cc.fillStyle = '#facc15'; cc.beginPath(); cc.arc(ex, ey + er * 0.12, er * 0.18, 0, Math.PI * 2); cc.fill();
    }),
    'GI': (c, s) => {
        stripesH(c, s, ['#fff', '#fff', '#da000c']);
        c.fillStyle = '#da000c'; c.fillRect(s * 0.28, s * 0.28, s * 0.44, s * 0.36); c.fillRect(s * 0.28, s * 0.2, s * 0.1, s * 0.1); c.fillRect(s * 0.45, s * 0.16, s * 0.1, s * 0.14); c.fillRect(s * 0.62, s * 0.2, s * 0.1, s * 0.1);
        c.fillStyle = '#facc15'; c.fillRect(s * 0.48, s * 0.62, s * 0.04, s * 0.24); c.beginPath(); c.arc(s * 0.5, s * 0.64, s * 0.06, 0, Math.PI * 2); c.fill();
    },
    'IM': (c, s) => {
        c.fillStyle = '#cf142b'; c.fillRect(0, 0, s, s);
        c.save(); c.translate(s / 2, s / 2); c.strokeStyle = '#facc15'; c.lineWidth = s * 0.085; c.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
            c.rotate(Math.PI * 2 / 3);
            c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 0.2); c.lineTo(s * 0.16, -s * 0.16); c.stroke();
        }
        c.restore();
    },
    'JE': (c, s) => {
        c.fillStyle = '#fff'; c.fillRect(0, 0, s, s);
        c.strokeStyle = '#cf142b'; c.lineWidth = s * 0.14; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.moveTo(s, 0); c.lineTo(0, s); c.stroke();
        drawShieldPath(c, s * 0.5, s * 0.24, s * 0.16, s * 0.2); c.fillStyle = '#cf142b'; c.fill();
    },
    'GG': (c, s) => {
        c.fillStyle = '#fff'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#e8112d'; c.fillRect(s * 0.39, 0, s * 0.22, s); c.fillRect(0, s * 0.39, s, s * 0.22);
        c.fillStyle = '#f9dd16'; c.fillRect(s * 0.46, s * 0.1, s * 0.08, s * 0.8); c.fillRect(s * 0.1, s * 0.46, s * 0.8, s * 0.08);
    },
    'AW': (c, s) => {
        c.fillStyle = '#418fde'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#ffd100'; c.fillRect(0, s * 0.65, s, s * 0.06); c.fillRect(0, s * 0.77, s, s * 0.06);
        drawStar(c, s * 0.24, s * 0.26, 4, s * 0.14, s * 0.055, 0, '#fff');
        drawStar(c, s * 0.24, s * 0.26, 4, s * 0.11, s * 0.04, 0, '#ef3340');
    },
    'CW': (c, s) => {
        c.fillStyle = '#002b7f'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#f9e814'; c.fillRect(0, s * 0.64, s, s * 0.13);
        drawStar(c, s * 0.2, s * 0.22, 5, s * 0.065, s * 0.03, -Math.PI / 2, '#fff');
        drawStar(c, s * 0.36, s * 0.36, 5, s * 0.095, s * 0.04, -Math.PI / 2, '#fff');
    },
    'SX': (c, s) => { biH(c, s, '#ed1c24', '#003893'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.46, s / 2); c.lineTo(0, s); c.closePath(); c.fill(); },
    'BQ': (c, s) => { c.fillStyle = '#012a87'; c.fillRect(0, 0, s, s); c.fillStyle = '#f9d90f'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, 0); c.lineTo(0, s); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = s * 0.28; c.beginPath(); c.moveTo(0, s); c.lineTo(s, 0); c.stroke(); drawStar(c, s * 0.26, s * 0.26, 6, s * 0.1, s * 0.05, 0, '#dc171d'); },
    'PF': (c, s) => {
        stripesH(c, s, ['#ed2939', '#fff', '#fff', '#ed2939']);
        c.fillStyle = '#facc15'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.17, Math.PI, 0); c.fill();
        c.fillStyle = '#002395'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.17, 0, Math.PI); c.fill();
        c.fillStyle = '#ed2939'; c.fillRect(s * 0.38, s * 0.44, s * 0.24, s * 0.08);
    },
    'NC': (c, s) => {
        triH(c, s, '#0035ad', '#ed4135', '#009543');
        c.fillStyle = '#fae600'; c.strokeStyle = '#000'; c.lineWidth = 2.5;
        c.beginPath(); c.arc(s * 0.38, s * 0.5, s * 0.2, 0, Math.PI * 2); c.fill(); c.stroke();
        c.fillStyle = '#000'; c.fillRect(s * 0.365, s * 0.32, s * 0.03, s * 0.36);
    },
    'RE': (c, s) => {
        c.fillStyle = '#3366ff'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#ffcc00';
        for (let i = 0; i < 3; i++) {
            const a = -Math.PI + i * Math.PI * 0.42;
            c.beginPath(); c.moveTo(s / 2, s * 0.56); c.lineTo(s / 2 + Math.cos(a) * s * 0.85, s * 0.56 + Math.sin(a) * s * 0.85); c.lineTo(s / 2 + Math.cos(a + 0.18) * s * 0.85, s * 0.56 + Math.sin(a + 0.18) * s * 0.85); c.closePath(); c.fill();
        }
        c.fillStyle = '#ff0000'; c.beginPath(); c.moveTo(0, s); c.lineTo(s / 2, s * 0.5); c.lineTo(s, s); c.closePath(); c.fill();
    },
    'GP': (c, s) => { c.fillStyle = '#000'; c.fillRect(0, 0, s, s); c.fillStyle = '#002395'; c.fillRect(0, 0, s, s * 0.28); c.fillStyle = '#facc15'; c.beginPath(); c.arc(s / 2, s * 0.62, s * 0.2, 0, Math.PI * 2); c.fill(); },
    'MQ': (c, s) => { biH(c, s, '#00a651', '#000'); c.fillStyle = '#ef1923'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.5, s / 2); c.lineTo(0, s); c.closePath(); c.fill(); },
    'GF': (c, s) => {
        c.fillStyle = '#078930'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#fcdd09'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, 0); c.lineTo(s, s); c.closePath(); c.fill();
        drawStar(c, s / 2, s / 2, 5, s * 0.18, s * 0.075, -Math.PI / 2, '#da121a');
    },
    'PM': (c, s) => { c.fillStyle = '#0072c6'; c.fillRect(0, 0, s, s); c.fillStyle = '#facc15'; c.fillRect(s * 0.36, s * 0.5, s * 0.48, s * 0.18); c.fillStyle = '#dc2626'; c.fillRect(0, 0, s * 0.28, s * 0.34); c.fillStyle = '#15803d'; c.fillRect(0, s * 0.34, s * 0.28, s * 0.33); c.fillStyle = '#fff'; c.fillRect(0, s * 0.67, s * 0.28, s * 0.33); },
    'YT': (c, s) => { c.fillStyle = '#fff'; c.fillRect(0, 0, s, s); drawShieldPath(c, s / 2, s / 2, s * 0.42, s * 0.48); c.fillStyle = '#1d4ed8'; c.fill(); c.fillStyle = '#dc2626'; c.fillRect(s * 0.29, s * 0.5, s * 0.42, s * 0.24); },
    'WF': (c, s) => {
        c.fillStyle = '#ed2939'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#002395'; c.fillRect(0, 0, s * 0.16, s * 0.44);
        c.fillStyle = '#fff'; c.fillRect(s * 0.16, 0, s * 0.16, s * 0.44);
        c.fillStyle = '#ed2939'; c.fillRect(s * 0.32, 0, s * 0.16, s * 0.44);
        c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(0, 0, s * 0.48, s * 0.44);
        c.fillStyle = '#fff';
        [[0.7, 0.38], [0.7, 0.68], [0.55, 0.53], [0.85, 0.53]].forEach(([x, y]) => {
            c.beginPath(); c.moveTo(s * x, s * y); c.lineTo(s * x - s * 0.08, s * y - s * 0.08); c.lineTo(s * x + s * 0.08, s * y - s * 0.08); c.closePath(); c.fill();
        });
    },
    'TF': (c, s) => {
        c.fillStyle = '#002395'; c.fillRect(0, 0, s, s);
        c.fillStyle = '#002395'; c.fillRect(0, 0, s * 0.16, s * 0.44); c.fillStyle = '#fff'; c.fillRect(s * 0.16, 0, s * 0.16, s * 0.44); c.fillStyle = '#ed2939'; c.fillRect(s * 0.32, 0, s * 0.16, s * 0.44);
        c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(0, 0, s * 0.48, s * 0.44);
        c.fillStyle = '#fff'; c.fillRect(s * 0.64, s * 0.4, s * 0.14, s * 0.05); c.fillRect(s * 0.69, s * 0.4, s * 0.04, s * 0.24);
    },
    'GL': (c, s) => {
        biH(c, s, '#fff', '#d00c33');
        c.fillStyle = '#d00c33'; c.beginPath(); c.arc(s * 0.4, s * 0.5, s * 0.24, Math.PI, 0); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 0.4, s * 0.5, s * 0.24, 0, Math.PI); c.fill();
    },
    'FO': (c, s) => nordic(c, s, '#fff', '#005eb8', '#ed2939'),
    'AX': (c, s) => nordic(c, s, '#0064ad', '#ffd300', '#da0e15'),
    'NF': (c, s) => {
        triV(c, s, '#007847', '#fff', '#007847');
        c.fillStyle = '#007847'; c.beginPath(); c.moveTo(s / 2, s * 0.22); c.lineTo(s * 0.38, s * 0.72); c.lineTo(s * 0.62, s * 0.72); c.closePath(); c.fill(); c.fillRect(s * 0.47, s * 0.7, s * 0.06, s * 0.1);
    },
    'CK': (c, s) => drawEnsign(c, s, '#012169', (cc, ex, ey, er) => {
        for (let i = 0; i < 15; i++) {
            const a = i * Math.PI * 2 / 15;
            drawStar(cc, ex + Math.cos(a) * er * 0.9, ey + Math.sin(a) * er * 0.9, 5, er * 0.16, er * 0.07, -Math.PI / 2, '#fff');
        }
    }),
    'NU': (c, s) => {
        c.fillStyle = '#fedd00'; c.fillRect(0, 0, s, s);
        drawUnionJack(c, 0, 0, s * 0.52, s * 0.5);
        c.fillStyle = '#012169'; c.beginPath(); c.arc(s * 0.26, s * 0.25, s * 0.085, 0, Math.PI * 2); c.fill();
        drawStar(c, s * 0.26, s * 0.25, 5, s * 0.062, s * 0.026, -Math.PI / 2, '#fedd00');
        [[0.26, 0.09], [0.26, 0.41], [0.1, 0.25], [0.42, 0.25]].forEach(([x, y]) => {
            drawStar(c, s * x, s * y, 5, s * 0.042, s * 0.018, -Math.PI / 2, '#fedd00');
        });
    },
    'TK': (c, s) => {
        c.fillStyle = '#00247d'; c.fillRect(0, 0, s, s);
        drawSouthernCross(c, s * 0.24, s * 0.44, s * 0.14, '#fff', false);
        c.fillStyle = '#fed100'; c.beginPath(); c.moveTo(s * 0.34, s * 0.68); c.quadraticCurveTo(s * 0.64, s * 0.34, s * 0.84, s * 0.68); c.closePath(); c.fill();
    },

    // === 歷史帝國與經典時代國家向量旗幟 ===
    'HIST-USSR': (c, s) => {
        c.fillStyle = '#cc0000'; c.fillRect(0, 0, s, s);
        // 上方金框五芒星
        drawStar(c, s * 0.34, s * 0.25, 5, s * 0.08, s * 0.034, -Math.PI / 2, '#ffd700');
        drawStar(c, s * 0.34, s * 0.25, 5, s * 0.052, s * 0.022, -Math.PI / 2, '#cc0000');
        // 鐮刀與鐵鎚
        c.save();
        c.translate(s * 0.34, s * 0.49);
        c.strokeStyle = '#ffd700';
        c.lineWidth = s * 0.044;
        c.lineCap = 'round';
        c.beginPath();
        c.arc(s * 0.01, -s * 0.01, s * 0.115, -Math.PI * 0.72, Math.PI * 0.62);
        c.stroke();
        c.lineWidth = s * 0.036;
        c.beginPath();
        c.moveTo(-s * 0.042, s * 0.107);
        c.lineTo(-s * 0.105, s * 0.145);
        c.stroke();
        c.rotate(-Math.PI * 0.26);
        c.fillStyle = '#ffd700';
        c.fillRect(-s * 0.018, -s * 0.095, s * 0.036, s * 0.22);
        c.fillRect(-s * 0.068, -s * 0.105, s * 0.136, s * 0.058);
        c.restore();
    },
    'HIST-DE-EMP': (c, s) => triH(c, s, '#000000', '#ffffff', '#dd0000'),
    'HIST-YU': (c, s) => {
        triH(c, s, '#003893', '#ffffff', '#de0000');
        drawStar(c, s / 2, s / 2, 5, s * 0.23, s * 0.095, -Math.PI / 2, '#facc15');
        drawStar(c, s / 2, s / 2, 5, s * 0.19, s * 0.075, -Math.PI / 2, '#de0000');
    },
    'HIST-MN-EMP': (c, s) => {
        c.fillStyle = '#0a4c9a'; c.fillRect(0, 0, s, s);
        // 帝國金色鑲邊橫紋
        c.fillStyle = '#facc15';
        c.fillRect(0, s * 0.16, s, s * 0.035);
        c.fillRect(0, s * 0.805, s, s * 0.035);
        // 金色光環與大蒙古日月火焰徽（索永布意象）
        c.strokeStyle = 'rgba(250,204,21,0.42)'; c.lineWidth = s * 0.028;
        c.beginPath(); c.arc(s / 2, s * 0.52, s * 0.26, 0, Math.PI * 2); c.stroke();
        c.fillStyle = '#facc15';
        c.beginPath(); c.arc(s / 2, s * 0.56, s * 0.125, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#0a4c9a';
        c.beginPath(); c.arc(s / 2, s * 0.52, s * 0.105, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#facc15';
        c.beginPath(); c.arc(s / 2, s * 0.49, s * 0.075, 0, Math.PI * 2); c.fill();
        // 頂部三叉火焰
        c.beginPath();
        c.moveTo(s / 2, s * 0.28);
        c.quadraticCurveTo(s * 0.55, s * 0.34, s * 0.535, s * 0.40);
        c.lineTo(s * 0.465, s * 0.40);
        c.quadraticCurveTo(s * 0.45, s * 0.34, s / 2, s * 0.28);
        c.closePath(); c.fill();
    },
    'HIST-ES-EMP': (c, s) => {
        c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s);
        const drawArm = (ang) => {
            c.save();
            c.translate(s / 2, s / 2);
            c.rotate(ang);
            c.fillStyle = '#c8102e';
            c.fillRect(-s * 0.62, -s * 0.062, s * 1.24, s * 0.124);
            // 勃艮第十字標誌性樹枝節刺
            for (const x of [-0.42, -0.22, 0.22, 0.42]) {
                c.fillRect(s * x - s * 0.024, -s * 0.135, s * 0.048, s * 0.085);
                c.fillRect(s * x - s * 0.024, s * 0.05, s * 0.048, s * 0.085);
            }
            c.restore();
        };
        drawArm(Math.PI / 4);
        drawArm(-Math.PI / 4);
    },
    'HIST-PT-EMP': (c, s) => {
        c.fillStyle = '#003399'; c.fillRect(0, 0, s / 2 + 1, s);
        c.fillStyle = '#ffffff'; c.fillRect(s / 2, 0, s / 2 + 1, s);
        // 王室金冠
        c.fillStyle = '#facc15';
        drawRoundedRect(c, s * 0.40, s * 0.29, s * 0.20, s * 0.065, 3); c.fill();
        c.beginPath();
        c.moveTo(s * 0.40, s * 0.31); c.lineTo(s * 0.42, s * 0.24);
        c.lineTo(s * 0.50, s * 0.28); c.lineTo(s * 0.58, s * 0.24);
        c.lineTo(s * 0.60, s * 0.31); c.closePath(); c.fill();
        // 葡萄牙王室紅邊五小盾
        drawShieldPath(c, s / 2, s * 0.56, s * 0.28, s * 0.34);
        c.fillStyle = '#dc2626'; c.fill();
        c.strokeStyle = '#facc15'; c.lineWidth = 2.5; c.stroke();
        drawShieldPath(c, s / 2, s * 0.56, s * 0.19, s * 0.24);
        c.fillStyle = '#ffffff'; c.fill();
        c.fillStyle = '#003399';
        [[0.5, 0.56], [0.5, 0.49], [0.5, 0.63], [0.445, 0.56], [0.555, 0.56]].forEach(([x, y]) => {
            drawRoundedRect(c, s * x - s * 0.022, s * y - s * 0.025, s * 0.044, s * 0.05, 1.5); c.fill();
        });
    },
    'HIST-IT-EMP': (c, s) => {
        triV(c, s, '#009246', '#ffffff', '#ce2b37');
        // 薩伏依王冠
        c.fillStyle = '#facc15';
        drawRoundedRect(c, s * 0.415, s * 0.32, s * 0.17, s * 0.055, 2.5); c.fill();
        c.beginPath();
        c.moveTo(s * 0.415, s * 0.34); c.lineTo(s * 0.44, s * 0.27);
        c.lineTo(s * 0.5, s * 0.305); c.lineTo(s * 0.56, s * 0.27);
        c.lineTo(s * 0.585, s * 0.34); c.closePath(); c.fill();
        // 薩伏依藍邊紅底白十字盾徽
        drawShieldPath(c, s / 2, s * 0.55, s * 0.22, s * 0.27);
        c.fillStyle = '#0055a4'; c.fill();
        drawShieldPath(c, s / 2, s * 0.55, s * 0.17, s * 0.21);
        c.fillStyle = '#ce2b37'; c.fill();
        c.fillStyle = '#ffffff';
        c.fillRect(s * 0.478, s * 0.455, s * 0.044, s * 0.19);
        c.fillRect(s * 0.422, s * 0.525, s * 0.156, s * 0.044);
    },
    'HIST-AH': (c, s) => {
        // 經典紅白紅／紅白綠雙色旗
        c.fillStyle = '#d21034'; c.fillRect(0, 0, s, s / 3 + 1);
        c.fillStyle = '#ffffff'; c.fillRect(0, s / 3, s, s / 3 + 1);
        c.fillStyle = '#d21034'; c.fillRect(0, s * 2 / 3, s / 2 + 1, s / 3 + 1);
        c.fillStyle = '#008000'; c.fillRect(s / 2, s * 2 / 3, s / 2 + 1, s / 3 + 1);
        const lx = s * 0.29, rx = s * 0.71, sy = s * 0.56, sw = s * 0.19, sh = s * 0.22;
        // 左側奧地利盾徽與金冠
        c.fillStyle = '#facc15';
        drawRoundedRect(c, lx - s * 0.06, sy - sh * 0.72, s * 0.12, s * 0.055, 2); c.fill();
        drawShieldPath(c, lx, sy, sw, sh);
        c.save(); c.clip();
        c.fillStyle = '#d21034'; c.fillRect(lx - sw / 2, sy - sh / 2, sw, sh);
        c.fillStyle = '#ffffff'; c.fillRect(lx - sw / 2, sy - sh * 0.17, sw, sh * 0.34);
        c.restore();
        drawShieldPath(c, lx, sy, sw, sh);
        c.strokeStyle = '#facc15'; c.lineWidth = 2.2; c.stroke();
        // 右側匈牙利盾徽與金冠
        c.fillStyle = '#facc15';
        drawRoundedRect(c, rx - s * 0.06, sy - sh * 0.72, s * 0.12, s * 0.055, 2); c.fill();
        drawShieldPath(c, rx, sy, sw, sh);
        c.save(); c.clip();
        c.fillStyle = '#d21034'; c.fillRect(rx, sy - sh / 2, sw / 2, sh);
        for (let i = 0; i < 6; i++) {
            c.fillStyle = i % 2 === 0 ? '#d21034' : '#ffffff';
            c.fillRect(rx - sw / 2, sy - sh / 2 + i * (sh / 6), sw / 2, sh / 6 + 1);
        }
        c.fillStyle = '#008000'; c.fillRect(rx, sy + sh * 0.2, sw / 2, sh * 0.32);
        c.fillStyle = '#ffffff';
        c.fillRect(rx + sw * 0.2, sy - sh * 0.28, sw * 0.09, sh * 0.48);
        c.fillRect(rx + sw * 0.08, sy - sh * 0.16, sw * 0.33, sh * 0.08);
        c.restore();
        drawShieldPath(c, rx, sy, sw, sh);
        c.strokeStyle = '#facc15'; c.lineWidth = 2.2; c.stroke();
    },
    'HIST-FR-EMP': (c, s) => {
        triV(c, s, '#002395', '#ffffff', '#ed2939');
        // 金色桂冠與帝國金鷹
        c.strokeStyle = '#d4af37'; c.lineWidth = s * 0.03;
        c.beginPath(); c.arc(s / 2, s * 0.55, s * 0.18, Math.PI * 0.18, Math.PI * 0.82); c.stroke();
        c.fillStyle = '#d4af37';
        c.beginPath();
        c.moveTo(s * 0.5, s * 0.45);
        c.lineTo(s * 0.31, s * 0.42);
        c.lineTo(s * 0.36, s * 0.56);
        c.lineTo(s * 0.44, s * 0.54);
        c.lineTo(s * 0.42, s * 0.65);
        c.lineTo(s * 0.5, s * 0.61);
        c.lineTo(s * 0.58, s * 0.65);
        c.lineTo(s * 0.56, s * 0.54);
        c.lineTo(s * 0.64, s * 0.56);
        c.lineTo(s * 0.69, s * 0.42);
        c.closePath(); c.fill();
        // 帝王金冠
        c.beginPath();
        c.moveTo(s * 0.41, s * 0.38);
        c.lineTo(s * 0.41, s * 0.30);
        c.lineTo(s * 0.455, s * 0.34);
        c.lineTo(s * 0.5, s * 0.27);
        c.lineTo(s * 0.545, s * 0.34);
        c.lineTo(s * 0.59, s * 0.30);
        c.lineTo(s * 0.59, s * 0.38);
        c.closePath(); c.fill();
    },
    'HIST-BE-EMP': (c, s) => {
        triV(c, s, '#111111', '#fdda24', '#ef3340');
        // 比利時王冠
        c.fillStyle = '#111111';
        drawRoundedRect(c, s * 0.41, s * 0.32, s * 0.18, s * 0.055, 2.5); c.fill();
        c.fillStyle = '#d4af37';
        c.beginPath();
        c.moveTo(s * 0.41, s * 0.33); c.lineTo(s * 0.43, s * 0.26);
        c.lineTo(s * 0.5, s * 0.30); c.lineTo(s * 0.57, s * 0.26);
        c.lineTo(s * 0.59, s * 0.33); c.closePath(); c.fill();
        // 黑底金獅王室盾徽
        drawShieldPath(c, s / 2, s * 0.55, s * 0.22, s * 0.26);
        c.fillStyle = '#111111'; c.fill();
        c.strokeStyle = '#facc15'; c.lineWidth = 2.6; c.stroke();
        c.fillStyle = '#facc15';
        c.beginPath(); c.arc(s * 0.5, s * 0.49, s * 0.045, 0, Math.PI * 2); c.fill();
        c.fillRect(s * 0.47, s * 0.515, s * 0.06, s * 0.095);
        c.fillRect(s * 0.435, s * 0.53, s * 0.04, s * 0.025);
        c.fillRect(s * 0.525, s * 0.53, s * 0.04, s * 0.025);
    },
    'HIST-NL-EMP': (c, s) => triH(c, s, '#ff6f00', '#ffffff', '#21468b'),
    'HIST-GB-EMP': (c, s) => drawEnsign(c, s, '#b91c1c', (cc, ex, ey, er) => {
        // 金色月桂光環與皇家金冠徽
        cc.strokeStyle = '#facc15'; cc.lineWidth = er * 0.16;
        cc.beginPath(); cc.arc(ex, ey + er * 0.06, er * 0.96, 0, Math.PI * 2); cc.stroke();
        cc.fillStyle = '#012169';
        cc.beginPath(); cc.arc(ex, ey + er * 0.06, er * 0.72, 0, Math.PI * 2); cc.fill();
        cc.fillStyle = '#facc15';
        cc.beginPath();
        cc.moveTo(ex - er * 0.48, ey + er * 0.26);
        cc.lineTo(ex - er * 0.48, ey - er * 0.14);
        cc.lineTo(ex - er * 0.18, ey + er * 0.04);
        cc.lineTo(ex, ey - er * 0.34);
        cc.lineTo(ex + er * 0.18, ey + er * 0.04);
        cc.lineTo(ex + er * 0.48, ey - er * 0.14);
        cc.lineTo(ex + er * 0.48, ey + er * 0.26);
        cc.closePath(); cc.fill();
        cc.fillStyle = '#dc2626';
        cc.fillRect(ex - er * 0.34, ey + er * 0.12, er * 0.68, er * 0.1);
    })
};

function drawCenterText(c, s, text, color = '#fff', stroke = null, scale = 1) {
    if (!text) return;
    const len = text.length;
    const fs = (len <= 1 ? s * 0.36 : (len === 2 ? s * 0.24 : (len === 3 ? s * 0.19 : s * 0.15))) * scale;
    c.font = `900 ${fs}px "Noto Sans TC", sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = s * 0.04; c.strokeText(text, s / 2, s / 2 + s * 0.01); }
    c.fillStyle = color;
    c.fillText(text, s / 2, s / 2 + s * 0.01);
}

function drawEntityBadge(c, s, bg, fg, text) {
    c.fillStyle = bg; c.fillRect(0, 0, s, s);
    c.strokeStyle = 'rgba(255,255,255,0.28)'; c.lineWidth = s * 0.08;
    c.beginPath(); c.arc(s / 2, s / 2, s * 0.36, 0, Math.PI * 2); c.stroke();
    c.fillStyle = fg;
    const len = (text || '').length;
    const fontSize = len <= 1 ? s * 0.44 : (len === 2 ? s * 0.28 : (len === 3 ? s * 0.21 : s * 0.165));
    c.font = `900 ${fontSize}px "Noto Sans TC", sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text || '', s / 2, s / 2 + s * 0.02);
}

function drawJapanPref(c, s, fd) {
    c.fillStyle = fd.bg; c.fillRect(0, 0, s, s);
    if (fd.id === 'JP-01') {
        // 北海道七芒星旗
        drawStar(c, s / 2, s / 2, 7, s * 0.33, s * 0.13, -Math.PI / 2, '#ffffff');
        drawStar(c, s / 2, s / 2, 7, s * 0.25, s * 0.09, -Math.PI / 2, '#dc2626');
        return;
    }
    if (fd.id === 'JP-47') {
        // 沖繩紅白同心圓旗
        c.fillStyle = '#c8102e'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.3, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.arc(s / 2, s * 0.44, s * 0.2, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#c8102e'; c.beginPath(); c.arc(s / 2, s * 0.4, s * 0.11, 0, Math.PI * 2); c.fill();
        return;
    }
    if (fd.id === 'JP-13') {
        // 東京都江戶紫六芒日章
        c.fillStyle = '#4b186e'; c.fillRect(0, 0, s, s);
        drawStar(c, s / 2, s / 2, 6, s * 0.3, s * 0.15, 0, '#ffffff');
        c.fillStyle = '#4b186e'; c.beginPath(); c.arc(s / 2, s / 2, s * 0.11, 0, Math.PI * 2); c.fill();
        return;
    }
    // 其他都道府縣：家紋幾何雙環 + 俐落單字徽
    c.strokeStyle = fd.fg; c.lineWidth = s * 0.075;
    c.beginPath(); c.arc(s / 2, s / 2, s * 0.3, 0, Math.PI * 2); c.stroke();
    c.lineWidth = s * 0.028; c.globalAlpha = 0.4;
    c.beginPath(); c.arc(s / 2, s / 2, s * 0.39, 0, Math.PI * 2); c.stroke();
    c.globalAlpha = 1;
    drawCenterText(c, s, fd.ch, fd.fg, null, 0.92);
}

function drawSubFlag(c, s, fd) {
    switch (fd.style) {
        case 'h2':
            biH(c, s, fd.c1, fd.c2);
            if (fd.text) drawCenterText(c, s, fd.text, fd.tc || '#fff', 'rgba(0,0,0,0.45)', 0.9);
            break;
        case 'h3':
            triH(c, s, fd.c1, fd.c2, fd.c3);
            if (fd.sun) drawStar(c, s / 2, s / 2, 12, s * 0.13, s * 0.068, 0, '#facc15');
            if (fd.text) drawCenterText(c, s, fd.text, fd.tc || '#fff', 'rgba(0,0,0,0.45)', 0.85);
            break;
        case 'v2':
            c.fillStyle = fd.c1; c.fillRect(0, 0, s / 2, s);
            c.fillStyle = fd.c2; c.fillRect(s / 2, 0, s / 2, s);
            if (fd.text) drawCenterText(c, s, fd.text, fd.tc || '#fff', 'rgba(0,0,0,0.45)', 0.9);
            break;
        case 'v3':
            triV(c, s, fd.c1, fd.c2, fd.c3);
            if (fd.text) drawCenterText(c, s, fd.text, fd.tc || '#fff', 'rgba(0,0,0,0.45)', 0.85);
            break;
        case 'solid':
            drawEntityBadge(c, s, fd.bg, fd.fg, fd.text || '');
            break;
        case 'crest':
            c.fillStyle = fd.bg; c.fillRect(0, 0, s, s);
            c.strokeStyle = fd.fg; c.lineWidth = s * 0.06;
            c.beginPath(); c.arc(s / 2, s / 2, s * 0.34, 0, Math.PI * 2); c.stroke();
            c.fillStyle = fd.fg; c.globalAlpha = 0.14;
            c.beginPath(); c.arc(s / 2, s / 2, s * 0.31, 0, Math.PI * 2); c.fill();
            c.globalAlpha = 1;
            drawCenterText(c, s, fd.text || '', fd.fg, null, 0.82);
            break;
        case 'diag':
            c.fillStyle = fd.c1; c.fillRect(0, 0, s, s);
            c.fillStyle = fd.c2; c.beginPath(); c.moveTo(s, 0); c.lineTo(s, s); c.lineTo(0, s); c.closePath(); c.fill();
            c.strokeStyle = fd.band || '#fff'; c.lineWidth = s * 0.2;
            c.beginPath(); c.moveTo(0, s); c.lineTo(s, 0); c.stroke();
            if (fd.text) drawCenterText(c, s, fd.text, fd.tc || '#fff', 'rgba(0,0,0,0.45)', 0.85);
            break;
        case 'diag3':
            c.fillStyle = fd.c1; c.fillRect(0, 0, s, s);
            c.fillStyle = fd.c2; c.beginPath(); c.moveTo(0, s); c.lineTo(s, 0); c.lineTo(s, s * 0.48); c.lineTo(s * 0.48, s); c.closePath(); c.fill();
            c.fillStyle = fd.c3; c.beginPath(); c.moveTo(s * 0.48, s); c.lineTo(s, s * 0.48); c.lineTo(s, s); c.closePath(); c.fill();
            break;
        case 'saltire':
            c.fillStyle = fd.bg; c.fillRect(0, 0, s, s);
            c.strokeStyle = fd.sc; c.lineWidth = s * 0.18;
            c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.moveTo(s, 0); c.lineTo(0, s); c.stroke();
            if (fd.dot) { drawShieldPath(c, s / 2, s / 2, s * 0.2, s * 0.24); c.fillStyle = fd.dot; c.fill(); }
            break;
        case 'ensign':
            drawEnsign(c, s, fd.bg || '#012169', (cc, ex, ey, er) => {
                cc.fillStyle = fd.ec || '#facc15';
                cc.beginPath(); cc.arc(ex, ey, er * 0.85, 0, Math.PI * 2); cc.fill();
                cc.strokeStyle = '#fff'; cc.lineWidth = 2; cc.stroke();
                if (fd.text) {
                    cc.fillStyle = '#0f172a';
                    cc.font = `900 ${er * 0.72}px sans-serif`;
                    cc.textAlign = 'center'; cc.textBaseline = 'middle';
                    cc.fillText(fd.text.slice(0, 3), ex, ey + 1);
                }
            });
            break;
        case 'quebec':
            c.fillStyle = '#003da5'; c.fillRect(0, 0, s, s);
            c.fillStyle = '#fff'; c.fillRect(s * 0.41, 0, s * 0.18, s); c.fillRect(0, s * 0.41, s, s * 0.18);
            [[0.22, 0.22], [0.78, 0.22], [0.22, 0.78], [0.78, 0.78]].forEach(([x, y]) => {
                drawStar(c, s * x, s * y, 4, s * 0.1, s * 0.045, 0, '#fff');
            });
            break;
        case 'bc':
            stripesH(c, s, ['#fff', '#003f87', '#fff', '#003f87', '#fff', '#003f87']);
            drawUnionJack(c, 0, 0, s, s * 0.44);
            c.fillStyle = '#facc15'; c.beginPath(); c.arc(s / 2, s * 0.56, s * 0.22, Math.PI, 0); c.fill();
            break;
        case 'nunavut':
            c.fillStyle = '#facc15'; c.fillRect(0, 0, s / 2, s);
            c.fillStyle = '#fff'; c.fillRect(s / 2, 0, s / 2, s);
            c.fillStyle = '#dc2626';
            c.fillRect(s * 0.46, s * 0.25, s * 0.08, s * 0.52);
            c.fillRect(s * 0.36, s * 0.44, s * 0.28, s * 0.08);
            drawStar(c, s * 0.76, s * 0.28, 5, s * 0.1, s * 0.042, -Math.PI / 2, '#1d4ed8');
            break;
        case 'de_by':
            c.fillStyle = '#fff'; c.fillRect(0, 0, s, s);
            c.fillStyle = '#0093dd';
            const step = s / 5;
            for (let r = -1; r < 6; r++) for (let k = -1; k < 6; k++) {
                if ((r + k) % 2 === 0) {
                    c.beginPath();
                    c.moveTo(k * step + step / 2, r * step);
                    c.lineTo((k + 1) * step, r * step + step * 0.6);
                    c.lineTo(k * step + step / 2, (r + 1) * step + step * 0.2);
                    c.lineTo(k * step, r * step + step * 0.6);
                    c.closePath(); c.fill();
                }
            }
            break;
        case 'de_hb':
            for (let i = 0; i < 8; i++) {
                c.fillStyle = i % 2 === 0 ? '#d21034' : '#fff';
                c.fillRect(0, i * s / 8, s, s / 8 + 1);
                c.fillStyle = i % 2 === 0 ? '#fff' : '#d21034';
                c.fillRect(0, i * s / 8, s * 0.16, s / 8 + 1);
            }
            break;
        case 'de_hh':
            c.fillStyle = '#e41e20'; c.fillRect(0, 0, s, s);
            c.fillStyle = '#fff';
            c.fillRect(s * 0.26, s * 0.42, s * 0.48, s * 0.34);
            c.fillRect(s * 0.28, s * 0.28, s * 0.11, s * 0.2);
            c.fillRect(s * 0.445, s * 0.2, s * 0.11, s * 0.28);
            c.fillRect(s * 0.61, s * 0.28, s * 0.11, s * 0.2);
            c.fillStyle = '#e41e20'; c.beginPath(); c.arc(s / 2, s * 0.76, s * 0.1, Math.PI, 0); c.fill();
            break;
        case 'br_sp':
            for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 === 0 ? '#000' : '#fff'; c.fillRect(0, i * s / 9, s, s / 9 + 1); }
            c.fillStyle = '#dc2626'; c.fillRect(0, 0, s * 0.46, s * 4 / 9);
            c.fillStyle = '#1e3a8a'; c.beginPath(); c.arc(s * 0.23, s * 0.22, s * 0.14, 0, Math.PI * 2); c.fill();
            break;
        case 'br_mg':
            c.fillStyle = '#fff'; c.fillRect(0, 0, s, s);
            c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(s / 2, s * 0.24); c.lineTo(s * 0.22, s * 0.72); c.lineTo(s * 0.78, s * 0.72); c.closePath(); c.fill();
            break;
        case 'br_ba':
            stripesH(c, s, ['#fff', '#dc2626', '#fff', '#dc2626']);
            c.fillStyle = '#0038a8'; c.fillRect(0, 0, s * 0.46, s / 2);
            c.fillStyle = '#fff'; c.beginPath(); c.moveTo(s * 0.23, s * 0.1); c.lineTo(s * 0.08, s * 0.4); c.lineTo(s * 0.38, s * 0.4); c.closePath(); c.fill();
            break;
        case 'br_pe':
            c.fillStyle = '#0047a0'; c.fillRect(0, 0, s, s * 0.65);
            c.fillStyle = '#fff'; c.fillRect(0, s * 0.65, s, s * 0.35);
            c.lineWidth = s * 0.05;
            c.strokeStyle = '#dc2626'; c.beginPath(); c.arc(s / 2, s * 0.65, s * 0.34, Math.PI, 0); c.stroke();
            c.strokeStyle = '#facc15'; c.beginPath(); c.arc(s / 2, s * 0.65, s * 0.28, Math.PI, 0); c.stroke();
            c.strokeStyle = '#16a34a'; c.beginPath(); c.arc(s / 2, s * 0.65, s * 0.22, Math.PI, 0); c.stroke();
            c.fillStyle = '#dc2626'; c.fillRect(s * 0.47, s * 0.72, s * 0.06, s * 0.2); c.fillRect(s * 0.4, s * 0.78, s * 0.2, s * 0.055);
            drawStar(c, s / 2, s * 0.22, 5, s * 0.08, s * 0.035, -Math.PI / 2, '#facc15');
            break;
        case 'my_kl':
            for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 === 0 ? '#dc2626' : '#fff'; c.fillRect(0, i * s / 8, s, s / 8 + 1); }
            c.fillStyle = '#0033a0'; c.fillRect(0, s * 0.3, s, s * 0.4);
            drawCrescentStar(c, s * 0.46, s * 0.5, s * 0.14, '#0033a0', '#facc15', '#facc15');
            break;
        case 'my_sbh':
            triH(c, s, '#38bdf8', '#ffffff', '#dc2626');
            c.fillStyle = '#0284c7'; c.fillRect(0, 0, s * 0.45, s * 0.52);
            c.fillStyle = '#1e3a8a'; c.beginPath(); c.moveTo(s * 0.08, s * 0.44); c.lineTo(s * 0.22, s * 0.16); c.lineTo(s * 0.36, s * 0.44); c.closePath(); c.fill();
            break;
        case 'my_swk':
            c.fillStyle = '#facc15'; c.fillRect(0, 0, s, s);
            c.strokeStyle = '#000'; c.lineWidth = s * 0.24; c.beginPath(); c.moveTo(0, s * 0.16); c.lineTo(s, s * 0.84); c.stroke();
            c.strokeStyle = '#dc2626'; c.lineWidth = s * 0.12; c.beginPath(); c.moveTo(0, s * 0.24); c.lineTo(s, s * 0.92); c.stroke();
            drawStar(c, s / 2, s / 2, 9, s * 0.18, s * 0.09, 0, '#facc15');
            break;
        case 'my_sgr':
            c.fillStyle = '#dc2626'; c.fillRect(0, 0, s / 2, s / 2); c.fillRect(s / 2, s / 2, s / 2, s / 2);
            c.fillStyle = '#facc15'; c.fillRect(s / 2, 0, s / 2, s / 2); c.fillRect(0, s / 2, s / 2, s / 2);
            drawCrescentStar(c, s * 0.26, s * 0.28, s * 0.13, '#dc2626', '#fff', '#fff');
            break;
        case 'split_diag':
            c.fillStyle = fd.c1; c.fillRect(0, 0, s, s);
            c.fillStyle = fd.c2; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.lineTo(0, s); c.closePath(); c.fill();
            break;
        case 'hstripes':
            stripesH(c, s, fd.cols || ['#dc2626', '#ffffff']);
            if (fd.text) drawCenterText(c, s, fd.text, fd.tc || '#fff', 'rgba(0,0,0,0.45)', 0.85);
            break;
        case 'quad':
            c.fillStyle = fd.c1; c.fillRect(0, 0, s / 2, s / 2);
            c.fillStyle = fd.c2; c.fillRect(s / 2, 0, s / 2, s / 2);
            c.fillStyle = fd.c3; c.fillRect(0, s / 2, s / 2, s / 2);
            c.fillStyle = fd.c4; c.fillRect(s / 2, s / 2, s / 2, s / 2);
            if (fd.text) drawCenterText(c, s, fd.text, fd.tc || '#fff', 'rgba(0,0,0,0.5)', 0.85);
            break;
        case 'ch_sz':
            c.fillStyle = '#dc2626'; c.fillRect(0, 0, s, s);
            c.fillStyle = '#ffffff';
            c.fillRect(s * 0.25, s * 0.18, s * 0.065, s * 0.2);
            c.fillRect(s * 0.182, s * 0.248, s * 0.2, s * 0.065);
            break;
        case 'ch_be':
            c.fillStyle = '#dc2626'; c.fillRect(0, 0, s, s);
            c.strokeStyle = '#facc15'; c.lineWidth = s * 0.34;
            c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.stroke();
            c.save(); c.translate(s / 2, s / 2); c.rotate(Math.PI / 4);
            c.fillStyle = '#111827';
            drawRoundedRect(c, -s * 0.18, -s * 0.08, s * 0.36, s * 0.16, s * 0.05);
            c.fill();
            c.beginPath(); c.arc(s * 0.16, -s * 0.04, s * 0.065, 0, Math.PI * 2); c.fill();
            c.restore();
            break;
        case 'ch_gr':
            c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s);
            c.fillStyle = '#111827'; c.fillRect(0, 0, s * 0.18, s / 2); c.fillRect(s * 0.32, 0, s * 0.18, s / 2);
            c.fillStyle = '#0055a4'; c.fillRect(s / 2, 0, s / 2, s / 2);
            c.fillStyle = '#facc15';
            c.fillRect(s * 0.71, s * 0.14, s * 0.06, s * 0.24);
            c.fillRect(s * 0.62, s * 0.23, s * 0.24, s * 0.06);
            c.fillStyle = '#111827';
            c.font = `900 ${s * 0.2}px "Noto Sans TC", sans-serif`;
            c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText('GR', s / 2, s * 0.72);
            break;
        case 'ch_vs':
            c.fillStyle = '#ffffff'; c.fillRect(0, 0, s / 2, s);
            c.fillStyle = '#dc2626'; c.fillRect(s / 2, 0, s / 2, s);
            [[0.31,0.28],[0.31,0.43],[0.31,0.58],[0.31,0.72]].forEach(([x, y]) => drawStar(c, s * x, s * y, 5, s * 0.052, s * 0.022, -Math.PI / 2, '#dc2626'));
            [[0.69,0.28],[0.69,0.43],[0.69,0.58],[0.69,0.72]].forEach(([x, y]) => drawStar(c, s * x, s * y, 5, s * 0.052, s * 0.022, -Math.PI / 2, '#ffffff'));
            [0.24,0.38,0.52,0.66,0.79].forEach((y, i) => drawStar(c, s / 2, s * y, 5, s * 0.048, s * 0.02, -Math.PI / 2, i % 2 === 0 ? '#dc2626' : '#ffffff'));
            break;
        case 'ch_ju':
            c.fillStyle = '#ffffff'; c.fillRect(0, 0, s / 2, s);
            for (let i = 0; i < 7; i++) {
                c.fillStyle = i % 2 === 0 ? '#dc2626' : '#ffffff';
                c.fillRect(s / 2, i * s / 7, s / 2, s / 7 + 1);
            }
            c.fillStyle = '#dc2626'; c.fillRect(s * 0.24, s * 0.28, s * 0.06, s * 0.44);
            c.beginPath(); c.arc(s * 0.27, s * 0.26, s * 0.09, Math.PI, 0); c.lineWidth = s * 0.05; c.strokeStyle = '#dc2626'; c.stroke();
            break;
        case 'es_cat':
            for (let i = 0; i < 9; i++) {
                c.fillStyle = i % 2 === 0 ? '#fcdd09' : '#da121a';
                c.fillRect(0, i * s / 9, s, s / 9 + 1);
            }
            if (fd.hoist) {
                c.fillStyle = '#0033a0'; c.fillRect(0, 0, s * 0.28, s);
                c.fillStyle = '#facc15'; c.fillRect(s * 0.14, s * 0.34, s * 0.06, s * 0.32);
            }
            if (fd.canton) {
                c.fillStyle = '#6b21a8'; c.fillRect(0, 0, s * 0.48, s * 0.48);
                c.fillStyle = '#facc15'; c.fillRect(s * 0.22, s * 0.2, s * 0.16, s * 0.18);
            }
            if (fd.shield) {
                drawShieldPath(c, s * 0.32, s * 0.5, s * 0.18, s * 0.22);
                c.fillStyle = '#facc15'; c.fill(); c.strokeStyle = '#dc2626'; c.lineWidth = 2; c.stroke();
            }
            break;
        case 'es_pv':
            c.fillStyle = '#d52b1e'; c.fillRect(0, 0, s, s);
            c.strokeStyle = '#009b48'; c.lineWidth = s * 0.16;
            c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.moveTo(s, 0); c.lineTo(0, s); c.stroke();
            c.fillStyle = '#ffffff';
            c.fillRect(s * 0.42, 0, s * 0.16, s);
            c.fillRect(0, s * 0.42, s, s * 0.16);
            break;
        case 'es_ga':
            c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s);
            c.strokeStyle = '#0099cc'; c.lineWidth = s * 0.18;
            c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.stroke();
            drawShieldPath(c, s / 2, s / 2, s * 0.18, s * 0.22);
            c.fillStyle = '#0033a0'; c.fill(); c.strokeStyle = '#facc15'; c.lineWidth = 2; c.stroke();
            break;
        case 'es_md':
            c.fillStyle = '#c60b1e'; c.fillRect(0, 0, s, s);
            [[0.26,0.4],[0.42,0.4],[0.58,0.4],[0.74,0.4],[0.34,0.6],[0.5,0.6],[0.66,0.6]].forEach(([x, y]) => {
                drawStar(c, s * x, s * y, 5, s * 0.068, s * 0.028, -Math.PI / 2, '#ffffff');
            });
            break;
        case 'ar_se':
            triV(c, s, '#0284c7', '#ffffff', '#0284c7');
            c.fillStyle = '#dc2626'; c.fillRect(s * 0.44, 0, s * 0.12, s);
            drawStar(c, s / 2, s / 2, 12, s * 0.12, s * 0.06, 0, '#facc15');
            break;
        case 'ar_tdf':
            c.fillStyle = '#0033a0'; c.fillRect(0, 0, s, s);
            c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.lineTo(0, s); c.closePath(); c.fill();
            c.fillStyle = '#ffffff';
            c.beginPath();
            c.moveTo(s * 0.16, s * 0.16); c.quadraticCurveTo(s * 0.44, s * 0.42, s * 0.56, s * 0.56);
            c.quadraticCurveTo(s * 0.44, s * 0.62, s * 0.24, s * 0.44);
            c.closePath(); c.fill();
            c.beginPath();
            c.moveTo(s * 0.5, s * 0.48); c.quadraticCurveTo(s * 0.66, s * 0.58, s * 0.82, s * 0.78);
            c.quadraticCurveTo(s * 0.62, s * 0.7, s * 0.46, s * 0.56);
            c.closePath(); c.fill();
            drawSouthernCross(c, s * 0.72, s * 0.28, s * 0.11, '#ffffff', false);
            break;
        default:
            drawEntityBadge(c, s, fd.bg || '#334155', fd.fg || '#fff', fd.text || '');
    }
}

function drawFlagContent(c, s, entity) {
    const fn = FLAG_DRAWERS[entity.id];
    if (fn) { fn(c, s); return; }
    const fd = entity.flagData;
    if (!fd) { c.fillStyle = '#334155'; c.fillRect(0, 0, s, s); return; }

    if (fd.kind === 'badge' || fd.kind === 'tw') {
        drawEntityBadge(c, s, fd.bg, fd.fg, fd.badge);
    } else if (fd.kind === 'jp') {
        drawJapanPref(c, s, fd);
    } else if (fd.kind === 'kr') {
        c.fillStyle = fd.bg; c.fillRect(0, 0, s, s);
        c.strokeStyle = fd.fg; c.lineWidth = s * 0.09;
        c.beginPath(); c.arc(s / 2, s / 2, s * 0.36, 0, Math.PI * 2); c.stroke();
        drawCenterText(c, s, fd.badge, fd.bg === '#ffffff' ? fd.fg : '#ffffff', fd.bg === '#ffffff' ? null : 'rgba(0,0,0,0.45)', 0.9);
    } else if (fd.kind === 'sub') {
        drawSubFlag(c, s, fd);
    } else if (fd.kind === 'ru') {
        if (fd.style === 'rainbow') {
            c.fillStyle = '#fff'; c.fillRect(0, 0, s, s);
            ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#2563eb', '#9333ea'].forEach((col, i) => {
                c.fillStyle = col; c.fillRect(0, s * (0.19 + i * 0.09), s, s * 0.068);
            });
        } else {
            biH(c, s, fd.c1, fd.c2);
            drawShieldPath(c, s / 2, s / 2, s * 0.2, s * 0.24);
            c.fillStyle = '#facc15'; c.fill(); c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2; c.stroke();
        }
    } else if (fd.kind === 'us') {
        const [a, b, d, e] = fd.cols;
        switch (fd.style) {
            case 'saltire':
                c.fillStyle = a; c.fillRect(0, 0, s, s);
                c.strokeStyle = b; c.lineWidth = s * 0.16;
                c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.moveTo(s, 0); c.lineTo(0, s); c.stroke();
                if (d) { c.fillStyle = d; c.beginPath(); c.arc(s / 2, s / 2, s * 0.14, 0, Math.PI * 2); c.fill(); }
                break;
            case 'arizona':
                c.fillStyle = d || '#1d4ed8'; c.fillRect(0, 0, s, s);
                for (let i = 0; i < 13; i++) {
                    if (i % 2 === 0) {
                        const a0 = Math.PI + i * Math.PI / 13, a1 = a0 + Math.PI / 13;
                        c.fillStyle = i % 4 === 0 ? a : b;
                        c.beginPath(); c.moveTo(s / 2, s / 2); c.arc(s / 2, s / 2, s, a0, a1); c.closePath(); c.fill();
                    }
                }
                drawStar(c, s / 2, s / 2, 5, s * 0.2, s * 0.09, -Math.PI / 2, '#f97316');
                break;
            case 'california':
                c.fillStyle = a; c.fillRect(0, 0, s, s);
                c.fillStyle = b; c.fillRect(0, s * 0.78, s, s * 0.22);
                c.fillStyle = d || '#15803d'; c.fillRect(s * 0.2, s * 0.64, s * 0.6, s * 0.08);
                drawStar(c, s * 0.22, s * 0.24, 5, s * 0.1, s * 0.042, -Math.PI / 2, b);
                c.fillStyle = '#78350f';
                c.beginPath(); c.ellipse(s * 0.54, s * 0.52, s * 0.21, s * 0.12, 0, 0, Math.PI * 2); c.fill();
                c.beginPath(); c.arc(s * 0.36, s * 0.47, s * 0.075, 0, Math.PI * 2); c.fill();
                c.fillRect(s * 0.4, s * 0.56, s * 0.06, s * 0.11); c.fillRect(s * 0.6, s * 0.56, s * 0.06, s * 0.11);
                break;
            case 'colorado':
                triH(c, s, a, b, a);
                c.fillStyle = d; c.beginPath(); c.arc(s * 0.36, s / 2, s * 0.22, 0, Math.PI * 2); c.fill();
                c.fillStyle = e; c.beginPath(); c.arc(s * 0.36, s / 2, s * 0.12, 0, Math.PI * 2); c.fill();
                break;
            case 'hawaii':
                stripesH(c, s, ['#fff', '#dc2626', '#1d4ed8', '#fff', '#dc2626', '#1d4ed8', '#fff', '#dc2626']);
                drawUnionJack(c, 0, 0, s * 0.5, s * 0.5);
                break;
            case 'maryland':
                c.fillStyle = a; c.fillRect(0, 0, s / 2, s / 2); c.fillRect(s / 2, s / 2, s / 2, s / 2);
                c.fillStyle = b; c.fillRect(0, 0, s / 4, s / 2); c.fillRect(s * 0.75, s / 2, s / 4, s / 2);
                c.fillStyle = d; c.fillRect(s / 2, 0, s / 2, s / 2); c.fillRect(0, s / 2, s / 2, s / 2);
                c.fillStyle = e; c.fillRect(s * 0.65, 0, s * 0.2, s / 2); c.fillRect(s * 0.15, s / 2, s * 0.2, s / 2);
                break;
            case 'minnesota':
                c.fillStyle = b; c.fillRect(0, 0, s, s);
                c.fillStyle = a; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.54, 0); c.lineTo(s * 0.34, s / 2); c.lineTo(s * 0.54, s); c.lineTo(0, s); c.closePath(); c.fill();
                drawStar(c, s * 0.2, s / 2, 8, s * 0.13, s * 0.06, 0, '#fff');
                break;
            case 'zia':
                c.fillStyle = a; c.fillRect(0, 0, s, s);
                c.fillStyle = b;
                c.fillRect(s * 0.45, s * 0.18, s * 0.1, s * 0.64);
                c.fillRect(s * 0.18, s * 0.45, s * 0.64, s * 0.1);
                c.beginPath(); c.arc(s / 2, s / 2, s * 0.16, 0, Math.PI * 2); c.fill();
                c.fillStyle = a; c.beginPath(); c.arc(s / 2, s / 2, s * 0.1, 0, Math.PI * 2); c.fill();
                break;
            case 'ohio':
                stripesH(c, s, [b, d, b, d, b]);
                c.fillStyle = a; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * 0.58, s / 2); c.lineTo(0, s); c.closePath(); c.fill();
                c.fillStyle = d; c.beginPath(); c.arc(s * 0.22, s / 2, s * 0.14, 0, Math.PI * 2); c.fill();
                c.fillStyle = b; c.beginPath(); c.arc(s * 0.22, s / 2, s * 0.09, 0, Math.PI * 2); c.fill();
                break;
            case 'tennessee':
                c.fillStyle = a; c.fillRect(0, 0, s, s); c.fillStyle = b; c.fillRect(s * 0.85, 0, s * 0.15, s);
                c.fillStyle = b; c.beginPath(); c.arc(s * 0.45, s / 2, s * 0.24, 0, Math.PI * 2); c.fill();
                c.strokeStyle = d; c.lineWidth = 4; c.stroke();
                drawStar(c, s * 0.45, s * 0.39, 5, s * 0.075, s * 0.032, -0.2, d);
                drawStar(c, s * 0.36, s * 0.55, 5, s * 0.075, s * 0.032, 0.2, d);
                drawStar(c, s * 0.54, s * 0.55, 5, s * 0.075, s * 0.032, 0.6, d);
                break;
            case 'texas':
                c.fillStyle = a; c.fillRect(0, 0, s * 0.38, s);
                c.fillStyle = b; c.fillRect(s * 0.38, 0, s * 0.62, s / 2);
                c.fillStyle = d; c.fillRect(s * 0.38, s / 2, s * 0.62, s / 2);
                drawStar(c, s * 0.19, s / 2, 5, s * 0.12, s * 0.05, -Math.PI / 2, '#fff');
                break;
            case 'utah':
                stripesH(c, s, [a, b, d]);
                c.fillStyle = a; c.beginPath(); c.moveTo(s * 0.5, s * 0.2); c.lineTo(s * 0.72, s * 0.34); c.lineTo(s * 0.72, s * 0.66); c.lineTo(s * 0.5, s * 0.8); c.lineTo(s * 0.28, s * 0.66); c.lineTo(s * 0.28, s * 0.34); c.closePath(); c.fill();
                c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke();
                c.fillStyle = e; c.beginPath(); c.arc(s * 0.5, s * 0.52, s * 0.11, 0, Math.PI * 2); c.fill();
                break;
            case 'diamond':
                c.fillStyle = a; c.fillRect(0, 0, s, s);
                c.fillStyle = d; c.beginPath(); c.moveTo(s / 2, s * 0.16); c.lineTo(s * 0.86, s / 2); c.lineTo(s / 2, s * 0.84); c.lineTo(s * 0.14, s / 2); c.closePath(); c.fill();
                c.fillStyle = b; c.beginPath(); c.moveTo(s / 2, s * 0.26); c.lineTo(s * 0.74, s / 2); c.lineTo(s / 2, s * 0.74); c.lineTo(s * 0.26, s / 2); c.closePath(); c.fill();
                break;
            case 'hstripe': triH(c, s, a, b, d || a); break;
            case 'vstripe': triV(c, s, a, b, d || a); break;
            case 'border':
                c.fillStyle = a; c.fillRect(0, 0, s, s);
                c.strokeStyle = b; c.lineWidth = s * 0.14; c.strokeRect(s * 0.07, s * 0.07, s * 0.86, s * 0.86);
                drawEntityBadge(c, s, 'rgba(0,0,0,0)', '#fff', d || 'WY');
                break;
            case 'stars':
                c.fillStyle = a; c.fillRect(0, 0, s, s);
                [[0.22, 0.28], [0.3, 0.42], [0.42, 0.5], [0.54, 0.56], [0.68, 0.5], [0.76, 0.66], [0.6, 0.74], [0.8, 0.2]].forEach(([x, y], i) => {
                    drawStar(c, s * x, s * y, 5, i === 7 ? s * 0.08 : s * 0.045, s * 0.02, -Math.PI / 2, b);
                });
                break;
            default:
                drawEntityBadge(c, s, a, b, d || '');
        }
    }
}

// 國旗點陣圖：對戰用的存入 flagCache（開局時清空，最多約 41 張）；
// 選單縮圖共用一張暫存畫布，避免瀏覽完 698 顆後佔用約 100MB 記憶體。
const FLAG_SIZE = 192;
const flagCache = new Map();
function renderFlagTo(cv, entity) {
    cv.width = FLAG_SIZE; cv.height = FLAG_SIZE; // 重設尺寸會同時清除舊的裁切與狀態
    const c = cv.getContext('2d');
    c.beginPath(); c.arc(FLAG_SIZE / 2, FLAG_SIZE / 2, FLAG_SIZE / 2, 0, Math.PI * 2); c.clip();
    try {
        drawFlagContent(c, FLAG_SIZE, entity);
    } catch (err) {
        console.error('flag draw failed:', entity.id, err);
        drawEntityBadge(c, FLAG_SIZE, '#334155', '#f8fafc', entity.name.slice(0, 2));
    }
    return cv;
}
function getFlagBitmap(entity) {
    let cv = flagCache.get(entity.id);
    if (!cv) {
        cv = renderFlagTo(document.createElement('canvas'), entity);
        flagCache.set(entity.id, cv);
    }
    return cv;
}
const thumbScratch = document.createElement('canvas');
function drawFlagThumb(cv, entity) {
    const c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height);
    c.drawImage(renderFlagTo(thumbScratch, entity), 0, 0, cv.width, cv.height);
}

// 球體光影只畫一次，之後以貼圖重複使用（原本每顆球每幀都建立一次漸層）
let ballShade = null;
function getBallShade() {
    if (ballShade) return ballShade;
    const r = 128;
    const cv = document.createElement('canvas');
    cv.width = cv.height = r * 2;
    const c = cv.getContext('2d');
    const grad = c.createRadialGradient(r * 0.65, r * 0.65, r * 0.1, r, r, r);
    grad.addColorStop(0, 'rgba(255,255,255,0.28)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.3)');
    c.fillStyle = grad;
    c.beginPath(); c.arc(r, r, r, 0, Math.PI * 2); c.fill();
    ballShade = cv;
    return cv;
}

/* =========================================================
   5. 國家／州省吸引／羈絆配對清單
========================================================= */
const CLASSIC_BONDS = [
    ['TW', 'JP', 'mutual'], ['US', 'CA', 'mutual'], ['AU', 'NZ', 'mutual'],
    ['DE', 'FR', 'mutual'], ['HK', 'TW', 'mutual'], ['CX', 'CC', 'mutual'],
    ['CX', 'AU', 'me_to_them'], ['CC', 'AU', 'me_to_them'],
    ['GB-ENG', 'GB-SCT', 'mutual'], ['GB-WLS', 'GB-NIR', 'mutual'],
    ['GB-SCT', 'IE', 'mutual'], ['US-TX', 'US-CA', 'me_to_them'],
    ['TW-HUA', 'TW-TTT', 'mutual'], ['TW-TPE', 'TW-NWT', 'mutual'],
    ['TW-KHH', 'TW-PIF', 'mutual'], ['TW-TXG', 'TW-NAN', 'mutual'],
    ['TW-HSZ', 'TW-HSQ', 'mutual'], ['TW-CYI', 'TW-CYQ', 'mutual'],
    ['TW-KIN', 'TW-LIE', 'mutual'], ['KR', 'JP', 'me_to_them'],
    ['JP-13', 'JP-27', 'mutual'], ['JP-01', 'JP-47', 'mutual'],
    ['JP-26', 'JP-29', 'mutual'], ['JP-47', 'TW', 'mutual'],
    ['JP-47', 'TW-HUA', 'mutual'], ['KR-11', 'KR-26', 'mutual'],
    ['KR-49', 'JP-47', 'mutual'], ['CA-ON', 'CA-QC', 'mutual'],
    ['CA-BC', 'US-WA', 'mutual'], ['AU-NSW', 'AU-VIC', 'mutual'],
    ['DE-BY', 'AT-9', 'mutual'], ['DE-BE', 'DE-BY', 'mutual'],
    ['BR-SP', 'BR-RJ', 'mutual'], ['MX-CMX', 'MX-JAL', 'mutual'],
    ['MY-KUL', 'MY-PNG', 'mutual'], ['MY-SBH', 'MY-SWK', 'mutual'],
    ['SG', 'MY', 'mutual'], ['ES', 'PT', 'mutual'], ['NO', 'SE', 'mutual'],
    ['FI', 'EE', 'mutual'], ['CZ', 'SK', 'mutual'], ['AR', 'BR', 'mutual'],
    ['RU', 'BY', 'mutual'], ['CN-BJ', 'CN-SH', 'mutual'], ['CN-GD', 'HK', 'mutual'],
    ['CN-SC', 'CN-CQ', 'mutual'], ['IN-DL', 'IN-MH', 'mutual'], ['IN-WB', 'IN-AS', 'mutual'],
    ['AM', 'GE', 'mutual'], ['AZ', 'TR', 'mutual'], ['KZ', 'KG', 'mutual'],
    ['BA', 'HR', 'mutual'], ['RS', 'ME', 'mutual'], ['AL', 'XK', 'mutual'],
    ['RO', 'MD', 'mutual'], ['TT', 'BB', 'mutual'], ['GY', 'SR', 'mutual'],
    ['GT', 'SV', 'mutual'], ['HN', 'NI', 'mutual'], ['RW', 'BI', 'mutual'],
    ['SD', 'SS', 'me_to_them'], ['CG', 'CD', 'mutual'], ['MG', 'MU', 'mutual'],
    ['BW', 'NA', 'mutual'], ['ZM', 'ZW', 'mutual'], ['NR', 'TV', 'mutual'], ['SB', 'VU', 'mutual'],
    ['CH-ZH', 'CH-GE', 'mutual'], ['CH-BE', 'CH-ZH', 'mutual'], ['CH-TI', 'IT', 'mutual'],
    ['CH-GE', 'FR', 'mutual'], ['CH-BS', 'DE-BW', 'mutual'], ['CH-VS', 'CH-VD', 'mutual'],
    ['ES-MD', 'ES-CT', 'mutual'], ['ES-AN', 'ES-VC', 'mutual'], ['ES-PV', 'ES-NC', 'mutual'],
    ['ES-GA', 'PT', 'mutual'], ['ES-CT', 'AD', 'mutual'], ['ES-IB', 'ES-CT', 'mutual'],
    ['AR-C', 'AR-B', 'mutual'], ['AR-M', 'CL', 'mutual'], ['AR-X', 'AR-S', 'mutual'],
    ['AR-V', 'AR-Z', 'mutual'], ['AR-N', 'BR', 'mutual'], ['AR-C', 'UY', 'mutual'],
    ['HIST-USSR', 'HIST-YU', 'mutual'], ['HIST-DE-EMP', 'HIST-AH', 'mutual'],
    ['HIST-GB-EMP', 'HIST-FR-EMP', 'mutual'], ['HIST-ES-EMP', 'HIST-PT-EMP', 'mutual'],
    ['HIST-NL-EMP', 'HIST-BE-EMP', 'mutual'], ['HIST-MN-EMP', 'MN', 'mutual'],
    ['HIST-IT-EMP', 'IT', 'mutual'], ['HIST-USSR', 'RU', 'mutual'],
    ['HIST-DE-EMP', 'DE', 'mutual'], ['HIST-GB-EMP', 'GB', 'mutual']
];

function getClassicPartner(id) {
    for (const [a, b, mode] of CLASSIC_BONDS) {
        if (a === id) return { partner: b, mode };
        if (b === id) return { partner: a, mode: mode === 'me_to_them' ? 'them_to_me' : (mode === 'them_to_me' ? 'me_to_them' : 'mutual') };
    }
    return null;
}


function addBond(a, b, mode = 'mutual') {
    CLASSIC_BONDS.push([a, b, mode]);
}

// === 匯出公開介面（同時支援主程式在執行期新增角色、國旗與羈絆） ===
global.CB_ASSETS = {
    version: '1.0.0',
    injectStyles,
    // 技能與道具
    Q_ORDER, Q_SKILLS, DEFAULT_ITEMS, mkItem,
    // 角色資料與動態新增 API
    ENTITIES, ENTITY_MAP, addEnt,
    // 國旗繪製引擎與輔助函式
    FLAG_SIZE, flagCache, FLAG_DRAWERS,
    renderFlagTo, getFlagBitmap, drawFlagThumb, getBallShade, drawFlagContent,
    normStr, drawRoundedRect,
    biH, triH, triV, stripesH, nordic, drawShieldPath, drawStar,
    drawUnionJack, drawEnsign, drawCrescentStar, drawSouthernCross,
    drawMapleLeaf, drawWelshDragon, drawUlsterEmblem,
    drawCenterText, drawEntityBadge, drawJapanPref, drawSubFlag,
    // 經典吸引羈絆
    CLASSIC_BONDS, getClassicPartner, addBond
};
})(window);
