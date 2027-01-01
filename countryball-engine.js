/* =========================================================
   國家球大亂鬥｜核心遊戲引擎（UI 模板 + 24 地圖 + 20 難度 + 物理／AI／繪圖 + Mod 擴充介面）
   用途：託管於 GitHub Pages，搭配 countryball-assets.js 使用。
   Canvas 主程式只需呼叫 window.CB_BOOT(api => { ... }) 即可自由擴充新國家球、國旗、地圖與玩法。
========================================================= */
(function (global) {
'use strict';

const GAME_HTML = "<!-- 主遊戲畫布 -->\n    <canvas id=\"gameCanvas\"></canvas>\n\n    <!-- 遊戲中 HUD -->\n    <div id=\"hudLayer\" class=\"hidden\">\n        <!-- 左上角：分數、存活、時間、前 3 排行榜、Buff 標籤 -->\n        <div class=\"fixed top-2.5 left-2.5 flex flex-col gap-1.5 max-w-[195px] sm:max-w-[230px]\">\n            <div class=\"glass-light rounded-2xl px-3 py-2 flex items-center gap-2.5\">\n                <div class=\"flex flex-col leading-tight\">\n                    <span class=\"text-[10px] text-sky-300 font-bold\">分數</span>\n                    <span id=\"hudScore\" class=\"text-lg sm:text-xl font-black text-white\">0</span>\n                </div>\n                <div class=\"w-px h-7 bg-white/15\"></div>\n                <div class=\"flex flex-col leading-tight\">\n                    <span class=\"text-[10px] text-emerald-300 font-bold\">存活</span>\n                    <span id=\"hudAlive\" class=\"text-sm sm:text-base font-black text-white\">0</span>\n                </div>\n                <div class=\"w-px h-7 bg-white/15\"></div>\n                <div class=\"flex flex-col leading-tight\">\n                    <span class=\"text-[10px] text-amber-300 font-bold\">時間</span>\n                    <span id=\"hudTime\" class=\"text-sm sm:text-base font-black text-white\">0:00</span>\n                </div>\n            </div>\n            <!-- 即時前三名 -->\n            <div id=\"hudLeaderboard\" class=\"glass-light rounded-xl px-2.5 py-1.5 text-[11px] leading-snug space-y-0.5\"></div>\n            <!-- 狀態 Buff 倒數 -->\n            <div id=\"hudBuffs\" class=\"flex flex-wrap gap-1\"></div>\n        </div>\n\n        <!-- 中央上方：連殺／事件橫幅 & 擊殺快報 -->\n        <div class=\"fixed top-2.5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 max-w-[46vw]\">\n            <div id=\"bannerToast\" class=\"hidden px-3.5 py-1 rounded-full bg-amber-500/90 text-slate-950 font-black text-xs sm:text-sm shadow-lg whitespace-nowrap\"></div>\n            <div id=\"comboBarWrap\" class=\"hidden flex flex-col items-center gap-0.5\">\n                <div id=\"comboBarLabel\" class=\"text-[10px] font-black text-amber-300 drop-shadow\">🔥 2 連殺</div>\n                <div class=\"combo-bar-track\"><div id=\"comboBarFill\" class=\"combo-bar-fill\"></div></div>\n            </div>\n            <div id=\"killFeed\" class=\"flex flex-col items-center gap-0.5 text-[11px] font-bold\"></div>\n        </div>\n\n        <!-- 右上角：功能按鈕 + 小地圖 -->\n        <div class=\"fixed top-2.5 right-2.5 flex flex-col items-end gap-1.5\">\n            <div class=\"flex items-center gap-1.5\">\n                <button id=\"btnMute\" type=\"button\" class=\"glass-light rounded-xl px-2.5 py-1.5 text-xs sm:text-sm font-bold text-white cursor-pointer\" title=\"靜音 (M)\">🔊</button>\n                <button id=\"btnSettingsHud\" type=\"button\" class=\"glass-light rounded-xl px-2.5 py-1.5 text-xs sm:text-sm font-bold text-sky-200 cursor-pointer\">⚙️ 按鍵</button>\n                <button id=\"btnPause\" type=\"button\" class=\"glass-light rounded-xl px-2.5 py-1.5 text-xs sm:text-sm font-bold text-amber-200 cursor-pointer\" title=\"暫停 (P)\">⏸️</button>\n            </div>\n            <canvas id=\"minimapCanvas\" width=\"112\" height=\"112\" class=\"rounded-xl border border-white/25 bg-slate-950/75 shadow-lg\"></canvas>\n        </div>\n    </div>\n\n    <!-- 觸控操作圖層 (固定方向鍵 + Q / E / 衝刺) -->\n    <div id=\"controlsLayer\" class=\"hidden\">\n        <!-- 固定十字方向鍵 -->\n        <div id=\"ctrlDpad\" class=\"ctrl-item dpad-shell\">\n            <div id=\"dpadUp\" class=\"dpad-arm dpad-up\">▲</div>\n            <div id=\"dpadDown\" class=\"dpad-arm dpad-down\">▼</div>\n            <div id=\"dpadLeft\" class=\"dpad-arm dpad-left\">◀</div>\n            <div id=\"dpadRight\" class=\"dpad-arm dpad-right\">▶</div>\n            <div class=\"dpad-center\"></div>\n        </div>\n\n        <!-- Q 專屬技能 -->\n        <button id=\"ctrlQ\" type=\"button\" class=\"ctrl-item skill-btn btn-q\">\n            <span id=\"ctrlQIcon\" class=\"text-2xl leading-none\">🌀</span>\n            <span id=\"ctrlQLabel\" class=\"text-[10px] mt-0.5 leading-none\">瞬移</span>\n            <span class=\"text-[9px] text-indigo-200 leading-none mt-0.5\">Q</span>\n            <div id=\"ctrlQCd\" class=\"skill-cd-overlay hidden\"></div>\n        </button>\n\n        <!-- E 傳統物品技能 -->\n        <button id=\"ctrlE\" type=\"button\" class=\"ctrl-item skill-btn btn-e\">\n            <span id=\"ctrlEIcon\" class=\"text-2xl leading-none\">🧋</span>\n            <span id=\"ctrlELabel\" class=\"text-[10px] mt-0.5 leading-none max-w-[60px] truncate\">珍奶</span>\n            <span class=\"text-[9px] text-amber-100 leading-none mt-0.5\">E</span>\n            <div id=\"ctrlECd\" class=\"skill-cd-overlay hidden\"></div>\n        </button>\n\n        <!-- 衝刺按鍵 -->\n        <button id=\"ctrlDash\" type=\"button\" class=\"ctrl-item skill-btn btn-dash\">\n            <span class=\"text-2xl leading-none\">💨</span>\n            <span class=\"text-[11px] mt-0.5 leading-none\">衝刺</span>\n            <div id=\"ctrlDashCd\" class=\"skill-cd-overlay hidden\"></div>\n        </button>\n    </div>\n\n    <!-- 自由拖曳編輯橫幅 -->\n    <div id=\"editBanner\" class=\"hidden glass rounded-2xl px-4 py-2 flex items-center gap-3 border-sky-400/60\">\n        <span class=\"text-xs sm:text-sm font-bold text-sky-200\">✋ 拖曳按鍵到順手的位置</span>\n        <button id=\"btnResetPosBanner\" type=\"button\" class=\"px-2.5 py-1 rounded-lg bg-slate-700 text-xs font-bold text-white cursor-pointer\">重置</button>\n        <button id=\"btnDoneEdit\" type=\"button\" class=\"px-3 py-1 rounded-lg bg-sky-500 text-xs font-black text-slate-950 cursor-pointer\">完成</button>\n    </div>\n\n    <!-- 主選單 -->\n    <div id=\"menuScreen\" class=\"flex flex-col p-2.5 sm:p-4\">\n        <div class=\"w-full max-w-6xl mx-auto flex-1 flex flex-col gap-2.5 min-h-0\">\n            <!-- 頂部標題與戰績列 -->\n            <div class=\"glass rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0\">\n                <div class=\"flex items-center gap-2.5\">\n                    <span class=\"text-2xl sm:text-3xl\">🌍</span>\n                    <div>\n                        <h1 class=\"text-lg sm:text-2xl font-black tracking-tight leading-none bg-gradient-to-r from-sky-300 via-white to-amber-300 bg-clip-text text-transparent\">國家球大亂鬥</h1>\n                        <div class=\"text-[11px] text-slate-300 mt-0.5\">\n                            最高 <strong id=\"statBest\" class=\"text-amber-300\">0</strong> ·\n                            勝場 <strong id=\"statWins\" class=\"text-emerald-300\">0</strong> ·\n                            擊敗 <strong id=\"statKills\" class=\"text-rose-300\">0</strong> ·\n                            最久 <strong id=\"statTime\" class=\"text-sky-300\">0:00</strong>\n                        </div>\n                    </div>\n                </div>\n                <div class=\"flex items-center gap-1.5\">\n                    <button id=\"btnAch\" type=\"button\" class=\"px-2.5 py-1.5 rounded-xl bg-amber-950/80 border border-amber-400/40 text-amber-200 text-xs sm:text-sm font-bold cursor-pointer\">🏅 <span id=\"btnAchCount\">0/12</span></button>\n                    <button id=\"btnMenuMute\" type=\"button\" class=\"px-2.5 py-1.5 rounded-xl bg-slate-800 border border-white/15 text-xs sm:text-sm font-bold cursor-pointer\">🔊</button>\n                    <button id=\"btnMenuSettings\" type=\"button\" class=\"px-3 py-1.5 rounded-xl bg-slate-800 border border-sky-400/40 text-sky-200 text-xs sm:text-sm font-bold cursor-pointer\">⚙️ 按鍵與設定</button>\n                </div>\n            </div>\n\n            <!-- 主要內容區（可捲動） -->\n            <div class=\"flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5 scroll-touch pr-0.5\">\n                <!-- 左側：1. 選擇國家球 (佔 7 欄) -->\n                <section class=\"lg:col-span-7 glass rounded-2xl p-3 flex flex-col gap-2 min-h-[300px] lg:min-h-0 lg:h-full\">\n                    <div class=\"flex flex-wrap items-center justify-between gap-2\">\n                        <div class=\"flex items-center gap-2\">\n                            <span class=\"text-sm sm:text-base font-black text-sky-300\">1. 選擇你的外觀</span>\n                            <span id=\"entityCountBadge\" class=\"text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-bold\">0</span>\n                        </div>\n                        <div class=\"flex items-center gap-1.5 flex-1 sm:flex-initial justify-end\">\n                            <div class=\"relative\">\n                                <input id=\"searchInput\" type=\"text\" placeholder=\"搜尋國名/帝國/州/省/縣市\" class=\"w-40 sm:w-56 pl-2.5 pr-7 py-1.5 rounded-xl bg-slate-900/90 border border-white/20 text-xs text-white focus:outline-none focus:border-sky-400\">\n                                <button id=\"btnClearSearch\" type=\"button\" class=\"hidden absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs font-black px-1 cursor-pointer\" title=\"清除搜尋\">✕</button>\n                            </div>\n                            <button id=\"btnRandEntity\" type=\"button\" class=\"px-2.5 py-1.5 rounded-xl bg-indigo-600/80 border border-indigo-400/40 text-xs font-bold whitespace-nowrap cursor-pointer\">🎲 隨機</button>\n                        </div>\n                    </div>\n\n                    <!-- 分類標籤 -->\n                    <div id=\"catTabs\" class=\"chip-scroll flex items-center gap-1.5 pb-0.5 shrink-0\"></div>\n\n                    <!-- 國家球網格 -->\n                    <div id=\"entityGrid\" class=\"flex-1 min-h-[190px] max-h-[320px] lg:max-h-none grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-1.5 scroll-touch pr-1 content-start\"></div>\n\n                    <!-- 已選國家預覽：Q 技能 / E 傳統物品 / 💘 吸引關係 -->\n                    <div class=\"grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1.5 border-t border-white/10 shrink-0\">\n                        <!-- Q 專屬技能 -->\n                        <div class=\"rounded-xl bg-indigo-950/60 border border-indigo-400/30 p-2 flex flex-col justify-between\">\n                            <div class=\"flex items-center justify-between gap-1\">\n                                <span class=\"text-[10px] font-bold text-indigo-300\">Q 專屬能力</span>\n                                <button id=\"btnCycleQ\" type=\"button\" class=\"px-1.5 py-0.5 rounded-md bg-indigo-600/80 hover:bg-indigo-500 text-[10px] font-bold text-white cursor-pointer\">切換能力</button>\n                            </div>\n                            <div class=\"flex items-center gap-1.5 mt-1\">\n                                <span id=\"prevQIcon\" class=\"text-xl\">🌀</span>\n                                <div class=\"leading-tight min-w-0\">\n                                    <div id=\"prevQName\" class=\"text-xs font-black text-white truncate\">空間瞬移</div>\n                                    <div id=\"prevQDesc\" class=\"text-[10px] text-indigo-200 truncate\">穿牆瞬移並獲短暫護盾</div>\n                                </div>\n                            </div>\n                        </div>\n                        <!-- E 傳統物品 -->\n                        <div class=\"rounded-xl bg-amber-950/55 border border-amber-400/30 p-2 flex flex-col justify-between\">\n                            <span class=\"text-[10px] font-bold text-amber-300\">E 傳統物品</span>\n                            <div class=\"flex items-center gap-1.5 mt-1\">\n                                <span id=\"prevEIcon\" class=\"text-xl\">🧋</span>\n                                <div class=\"leading-tight min-w-0\">\n                                    <div id=\"prevEName\" class=\"text-xs font-black text-white truncate\">珍珠奶茶</div>\n                                    <div id=\"prevEDesc\" class=\"text-[10px] text-amber-200 truncate\">三連發擊退敵人</div>\n                                </div>\n                            </div>\n                        </div>\n                        <!-- 💘 吸引關係 -->\n                        <div class=\"rounded-xl bg-pink-950/50 border border-pink-400/30 p-2 flex flex-col gap-1\">\n                            <div class=\"flex items-center justify-between gap-1\">\n                                <span class=\"text-[10px] font-bold text-pink-300\">💘 吸引關係</span>\n                                <select id=\"bondModeSelect\" class=\"bg-slate-900 border border-pink-400/40 rounded px-1 py-0.5 text-[10px] text-pink-200 font-bold\">\n                                    <option value=\"auto\">自動經典</option>\n                                    <option value=\"mutual\">互相吸引</option>\n                                    <option value=\"me_to_them\">我被牠吸引</option>\n                                    <option value=\"them_to_me\">牠被我吸引</option>\n                                </select>\n                            </div>\n                            <select id=\"bondTargetSelect\" class=\"w-full bg-slate-900 border border-pink-400/30 rounded px-1.5 py-0.5 text-[11px] text-white font-bold\"></select>\n                            <div id=\"bondSummary\" class=\"text-[10px] text-pink-200 truncate\">與日本互相吸引</div>\n                        </div>\n                    </div>\n                </section>\n\n                <!-- 右側：2. 地圖 + 3. 難度 (佔 5 欄) -->\n                <div class=\"lg:col-span-5 flex flex-col gap-2.5 lg:h-full lg:min-h-0\">\n                    <!-- 2. 地圖選擇 -->\n                    <section class=\"glass rounded-2xl p-3 flex flex-col gap-2 lg:flex-1 lg:min-h-0\">\n                        <div class=\"flex items-center justify-between gap-2\">\n                            <span class=\"text-sm sm:text-base font-black text-amber-300\">2. 選擇競技場地圖 (<span id=\"mapTotalCount\">24</span>)</span>\n                            <button id=\"btnRandMap\" type=\"button\" class=\"px-2 py-1 rounded-lg bg-amber-600/80 text-[11px] font-bold cursor-pointer\">🎲 隨機</button>\n                        </div>\n                        <div id=\"mapCatTabs\" class=\"flex items-center gap-1.5\">\n                            <button type=\"button\" data-mcat=\"all\" class=\"mcat-btn px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500 text-slate-950 cursor-pointer\">全部</button>\n                            <button type=\"button\" data-mcat=\"real\" class=\"mcat-btn px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-800 text-slate-300 cursor-pointer\">真實輪廓 (<span id=\"mapRealCount\">14</span>)</button>\n                            <button type=\"button\" data-mcat=\"classic\" class=\"mcat-btn px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-800 text-slate-300 cursor-pointer\">經典 (<span id=\"mapClassicCount\">10</span>)</button>\n                        </div>\n                        <div id=\"mapGrid\" class=\"grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-1.5 max-h-[210px] lg:max-h-none lg:flex-1 scroll-touch pr-1 content-start\"></div>\n                    </section>\n\n                    <!-- 3. 難度選擇 -->\n                    <section class=\"glass rounded-2xl p-3 flex flex-col gap-2 lg:max-h-[250px]\">\n                        <div class=\"flex items-center justify-between gap-2\">\n                            <span class=\"text-sm sm:text-base font-black text-rose-300\">3. 選擇難度 (20)</span>\n                            <button id=\"btnRandDiff\" type=\"button\" class=\"px-2 py-1 rounded-lg bg-rose-600/80 text-[11px] font-bold cursor-pointer\">🎲 隨機</button>\n                        </div>\n                        <div id=\"diffGrid\" class=\"grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-4 gap-1.5 max-h-[160px] scroll-touch pr-1\"></div>\n                    </section>\n                </div>\n            </div>\n\n            <!-- 底部開始按鈕 -->\n            <div class=\"shrink-0 flex flex-col items-center gap-1\">\n                <button id=\"btnStartGame\" type=\"button\" class=\"btn-primary w-full py-3 sm:py-3.5 rounded-2xl text-base sm:text-lg font-black tracking-wider text-white cursor-pointer\">\n                    ⚔️ 開始大亂鬥！\n                </button>\n                <div class=\"hidden sm:block text-[10px] text-slate-400\">鍵盤操作：WASD / 方向鍵移動 · Q 專屬能力 · E 傳統物品 · Space 衝刺 · P 暫停 · M 靜音</div>\n            </div>\n        </div>\n    </div>\n\n    <!-- 暫停視窗 -->\n    <div id=\"pauseModal\" class=\"hidden flex items-center justify-center p-4\">\n        <div class=\"glass rounded-3xl p-6 max-w-xs w-full text-center flex flex-col gap-3\">\n            <div class=\"text-4xl\">⏸️</div>\n            <h2 class=\"text-2xl font-black text-white\">遊戲已暫停</h2>\n            <button id=\"btnResume\" type=\"button\" class=\"btn-primary py-2.5 rounded-xl font-black text-white cursor-pointer\">繼續對戰</button>\n            <button id=\"btnPauseSettings\" type=\"button\" class=\"py-2.5 rounded-xl bg-slate-700 font-bold text-sky-200 cursor-pointer\">⚙️ 按鍵與設定</button>\n            <button id=\"btnPauseRestart\" type=\"button\" class=\"py-2.5 rounded-xl bg-emerald-700 font-bold text-white cursor-pointer\">🔄 重新開始本局</button>\n            <button id=\"btnPauseMenu\" type=\"button\" class=\"py-2.5 rounded-xl bg-slate-800 border border-white/15 font-bold text-slate-200 cursor-pointer\">🏠 返回主選單</button>\n        </div>\n    </div>\n\n    <!-- 結算視窗 -->\n    <div id=\"gameOverScreen\" class=\"hidden flex items-center justify-center p-4\">\n        <div class=\"glass rounded-3xl p-6 max-w-sm w-full text-center flex flex-col gap-3\">\n            <div id=\"goIcon\" class=\"text-5xl\">🏆</div>\n            <h2 id=\"goTitle\" class=\"text-2xl sm:text-3xl font-black text-amber-300\">稱霸競技場！</h2>\n            <div id=\"goRankTitle\" class=\"text-xs font-bold px-3 py-1 rounded-full bg-amber-500/20 text-amber-200 self-center border border-amber-400/30\">霸主之姿</div>\n            <div class=\"grid grid-cols-2 gap-2 text-left bg-slate-900/75 rounded-2xl p-3 text-xs\">\n                <div>分數：<strong id=\"goScore\" class=\"text-white text-sm\">0</strong></div>\n                <div>擊敗：<strong id=\"goKills\" class=\"text-rose-300 text-sm\">0</strong></div>\n                <div>存活：<strong id=\"goTime\" class=\"text-sky-300 text-sm\">0:00</strong></div>\n                <div>難度：<strong id=\"goDiff\" class=\"text-amber-300 text-sm\">普通</strong></div>\n                <div>最高連殺：<strong id=\"goCombo\" class=\"text-orange-300 text-sm\">0</strong></div>\n                <div>吞噬能量：<strong id=\"goOrbs\" class=\"text-lime-300 text-sm\">0</strong></div>\n                <div>施放技能：<strong id=\"goSkills\" class=\"text-indigo-300 text-sm\">0</strong></div>\n                <div>王者懸賞：<strong id=\"goKings\" class=\"text-yellow-300 text-sm\">0</strong></div>\n                <div class=\"col-span-2 text-center text-slate-300 pt-1 border-t border-white/10\">名次：<strong id=\"goRank\" class=\"text-emerald-300 text-sm\">#1</strong> · 最高分：<strong id=\"goBest\" class=\"text-amber-300 text-sm\">0</strong></div>\n            </div>\n            <button id=\"btnPlayAgain\" type=\"button\" class=\"btn-primary py-3 rounded-xl font-black text-white cursor-pointer\">再戰一局</button>\n            <button id=\"btnGoMenu\" type=\"button\" class=\"py-2.5 rounded-xl bg-slate-800 border border-white/15 font-bold text-slate-200 cursor-pointer\">返回主選單</button>\n        </div>\n    </div>\n\n    <!-- ⚙️ 按鍵與遊戲設定面板 -->\n    <div id=\"settingsModal\" class=\"hidden flex items-center justify-center p-3\">\n        <div class=\"glass rounded-3xl p-4 sm:p-5 max-w-md w-full max-h-[88vh] flex flex-col gap-3\">\n            <div class=\"flex items-center justify-between border-b border-white/10 pb-2\">\n                <h2 class=\"text-lg font-black text-sky-300\">⚙️ 按鍵與對戰設定</h2>\n                <button id=\"btnCloseSettings\" type=\"button\" class=\"px-3 py-1 rounded-xl bg-slate-700 text-xs font-bold cursor-pointer\">關閉</button>\n            </div>\n            <div class=\"scroll-touch flex flex-col gap-3 pr-1 text-xs sm:text-sm\">\n                <!-- 移動操控模式 -->\n                <div>\n                    <div class=\"font-bold text-slate-200 mb-1.5\">移動操控方式</div>\n                    <div class=\"grid grid-cols-3 gap-1.5\">\n                        <button type=\"button\" data-movemode=\"dpad\" class=\"set-move-btn py-2 rounded-xl border font-bold cursor-pointer\">✚ 方向鍵</button>\n                        <button type=\"button\" data-movemode=\"joystick\" class=\"set-move-btn py-2 rounded-xl border font-bold cursor-pointer\">🕹️ 搖桿</button>\n                        <button type=\"button\" data-movemode=\"follow\" class=\"set-move-btn py-2 rounded-xl border font-bold cursor-pointer\">👆 跟隨</button>\n                    </div>\n                </div>\n\n                <!-- 技能按鍵左右手配置 -->\n                <div>\n                    <div class=\"font-bold text-slate-200 mb-1.5\">按鍵配置（左右手）</div>\n                    <div class=\"grid grid-cols-3 gap-1.5\">\n                        <button type=\"button\" data-preset=\"right\" class=\"set-preset-btn py-2 rounded-xl border font-bold cursor-pointer\">右手技能</button>\n                        <button type=\"button\" data-preset=\"left\" class=\"set-preset-btn py-2 rounded-xl border font-bold cursor-pointer\">左手技能</button>\n                        <button type=\"button\" data-preset=\"center\" class=\"set-preset-btn py-2 rounded-xl border font-bold cursor-pointer\">底部置中</button>\n                    </div>\n                </div>\n\n                <!-- 按鍵大小 & 透明度 -->\n                <div class=\"grid grid-cols-2 gap-3 bg-slate-900/60 rounded-xl p-2.5\">\n                    <label class=\"flex flex-col gap-1\">\n                        <span class=\"font-bold text-slate-200\">按鍵大小：<strong id=\"valScale\" class=\"text-sky-300\">100%</strong></span>\n                        <input id=\"sliderScale\" type=\"range\" min=\"80\" max=\"140\" step=\"5\" value=\"100\" class=\"w-full accent-sky-400\">\n                    </label>\n                    <label class=\"flex flex-col gap-1\">\n                        <span class=\"font-bold text-slate-200\">透明度：<strong id=\"valOpacity\" class=\"text-sky-300\">90%</strong></span>\n                        <input id=\"sliderOpacity\" type=\"range\" min=\"35\" max=\"100\" step=\"5\" value=\"90\" class=\"w-full accent-sky-400\">\n                    </label>\n                </div>\n\n                <!-- 自由拖曳與重置 -->\n                <div class=\"grid grid-cols-2 gap-2\">\n                    <button id=\"btnStartEditLayout\" type=\"button\" class=\"py-2 rounded-xl bg-sky-600/90 font-bold text-white cursor-pointer\">✋ 自由拖曳調整位置</button>\n                    <button id=\"btnResetLayout\" type=\"button\" class=\"py-2 rounded-xl bg-slate-700 font-bold text-slate-200 cursor-pointer\">↩️ 重置預設位置</button>\n                </div>\n\n                <!-- 自動施放（長按也會連發） -->\n                <div class=\"bg-slate-900/60 rounded-xl p-2.5 flex flex-col gap-2\">\n                    <div class=\"font-bold text-amber-300\">自動施放（按住按鍵不放亦會連發）</div>\n                    <div class=\"grid grid-cols-3 gap-2\">\n                        <label class=\"flex items-center gap-1.5 cursor-pointer\"><input id=\"chkAutoQ\" type=\"checkbox\" class=\"accent-indigo-400\"><span>自動 Q</span></label>\n                        <label class=\"flex items-center gap-1.5 cursor-pointer\"><input id=\"chkAutoE\" type=\"checkbox\" class=\"accent-amber-400\"><span>自動 E</span></label>\n                        <label class=\"flex items-center gap-1.5 cursor-pointer\"><input id=\"chkAutoDash\" type=\"checkbox\" class=\"accent-emerald-400\"><span>自動衝刺</span></label>\n                    </div>\n                </div>\n\n                <!-- 玩法與音效開關 -->\n                <div class=\"bg-slate-900/60 rounded-xl p-2.5 grid grid-cols-2 gap-2\">\n                    <label class=\"flex items-center gap-1.5 cursor-pointer\"><input id=\"chkAiSkills\" type=\"checkbox\" class=\"accent-sky-400\"><span>AI 使用技能</span></label>\n                    <label class=\"flex items-center gap-1.5 cursor-pointer\"><input id=\"chkShrinkZone\" type=\"checkbox\" class=\"accent-rose-400\"><span>🌪️ 縮圈模式</span></label>\n                    <label class=\"flex items-center gap-1.5 cursor-pointer\"><input id=\"chkEvents\" type=\"checkbox\" class=\"accent-amber-400\"><span>🎲 隨機事件</span></label>\n                    <label class=\"flex items-center gap-1.5 cursor-pointer\"><input id=\"chkAttract\" type=\"checkbox\" class=\"accent-pink-400\"><span>💘 國家吸引</span></label>\n                    <label class=\"flex items-center gap-1.5 cursor-pointer\"><input id=\"chkSfx\" type=\"checkbox\" class=\"accent-emerald-400\"><span>🔊 音效</span></label>\n                    <label class=\"flex items-center gap-1.5 cursor-pointer\"><input id=\"chkVibrate\" type=\"checkbox\" class=\"accent-purple-400\"><span>📳 震動回饋</span></label>\n                    <label class=\"flex items-center gap-1.5 cursor-pointer\"><input id=\"chkAimLine\" type=\"checkbox\" class=\"accent-cyan-400\"><span>🎯 瞄準輔助線</span></label>\n                    <label class=\"flex items-center gap-1.5 cursor-pointer\"><input id=\"chkThreatRing\" type=\"checkbox\" class=\"accent-orange-400\"><span>⭕ 威脅色環</span></label>\n                    <label class=\"flex items-center gap-1.5 cursor-pointer col-span-2\"><input id=\"chkHighQuality\" type=\"checkbox\" class=\"accent-yellow-400\"><span>✨ 高畫質銳利模式（舊平板可關閉更省電）</span></label>\n                </div>\n\n                <!-- 自訂任意兩國吸引（看戲模式） -->\n                <div class=\"bg-pink-950/35 border border-pink-400/25 rounded-xl p-2.5 flex flex-col gap-1.5\">\n                    <div class=\"font-bold text-pink-300\">💘 自訂任意兩國吸引（選填，場上必出現）</div>\n                    <div class=\"flex items-center gap-1.5 text-[11px]\">\n                        <select id=\"customAttractA\" class=\"flex-1 bg-slate-900 border border-white/20 rounded-lg px-1.5 py-1 text-white\"></select>\n                        <span class=\"text-pink-300 font-bold shrink-0\">被</span>\n                        <select id=\"customAttractB\" class=\"flex-1 bg-slate-900 border border-white/20 rounded-lg px-1.5 py-1 text-white\"></select>\n                        <span class=\"text-pink-300 font-bold shrink-0\">吸引</span>\n                    </div>\n                </div>\n\n                <!-- 對戰中快捷操作 -->\n                <div id=\"settingsInGameBtns\" class=\"hidden grid grid-cols-2 gap-2 pt-1\">\n                    <button id=\"btnSettingsRestart\" type=\"button\" class=\"py-2 rounded-xl bg-emerald-700 font-bold text-white cursor-pointer\">🔄 重新開始本局</button>\n                    <button id=\"btnSettingsMenu\" type=\"button\" class=\"py-2 rounded-xl bg-rose-700/80 font-bold text-white cursor-pointer\">🏠 返回主選單</button>\n                </div>\n            </div>\n        </div>\n    </div>\n\n    <!-- 🏅 成就與戰績視窗 -->\n    <div id=\"achModal\" class=\"hidden flex items-center justify-center p-3\">\n        <div class=\"glass rounded-3xl p-4 sm:p-5 max-w-lg w-full max-h-[86vh] flex flex-col gap-3\">\n            <div class=\"flex items-center justify-between border-b border-white/10 pb-2\">\n                <h2 class=\"text-lg font-black text-amber-300\">🏅 成就徽章與總戰績</h2>\n                <button id=\"btnCloseAch\" type=\"button\" class=\"px-3 py-1 rounded-xl bg-slate-700 text-xs font-bold cursor-pointer\">關閉</button>\n            </div>\n            <div id=\"achSummary\" class=\"grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center bg-slate-900/65 rounded-2xl p-2.5 text-[11px]\"></div>\n            <div id=\"achList\" class=\"scroll-touch grid grid-cols-1 sm:grid-cols-2 gap-2 pr-1\"></div>\n        </div>\n    </div>";

let engineBooted = false;

function mountEngine(modFn) {
    if (engineBooted) return;
    const ASSETS = global.CB_ASSETS;
    if (!ASSETS) {
        const msg = '⚠️ 找不到 countryball-assets.js，請確認靜態資源已先載入。';
        console.error(msg);
        if (document.body) {
            document.body.innerHTML = `<div style="padding:24px;color:#fecaca;background:#0f172a;font-family:sans-serif;font-weight:bold;">${msg}</div>`;
        }
        return;
    }
    engineBooted = true;
    ASSETS.injectStyles();

    if (!document.getElementById('gameCanvas')) {
        document.body.insertAdjacentHTML('afterbegin', GAME_HTML);
    }

    // 從靜態資源套件解構所有資料與繪圖函式
    const {
        Q_ORDER, Q_SKILLS, DEFAULT_ITEMS, mkItem,
        ENTITIES, ENTITY_MAP, addEnt,
        FLAG_SIZE, flagCache, FLAG_DRAWERS,
        renderFlagTo, getFlagBitmap, drawFlagThumb, getBallShade, drawFlagContent,
        drawStar, CLASSIC_BONDS, getClassicPartner, addBond
    } = ASSETS;

    // 擴充掛鉤（讓 Canvas 內的 Mod 可以安全介入開局、每幀更新、畫面繪製）
    const hooks = { onStart: [], onUpdate: [], onRender: [] };
    function runHooks(name, ...args) {
        const list = hooks[name];
        if (!list || !list.length) return;
        for (const fn of list) {
            try { fn(...args); } catch (err) { console.error(`Mod hook [${name}] error:`, err); }
        }
    }

/* =========================================================
   1. 工具函式、安全儲存、戰績與音效系統
========================================================= */
function safeGet(key, fallback = null) {
    try {
        const v = localStorage.getItem(key);
        return v !== null ? JSON.parse(v) : fallback;
    } catch { return fallback; }
}
function safeSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}
function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function dist(x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1; return Math.sqrt(dx * dx + dy * dy); }
function rand(a, b) { return a + Math.random() * (b - a); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function normStr(s) { return (s || '').toLowerCase().replace(/臺/g, '台').trim(); }
function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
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

// 戰績紀錄與收藏
let stats = Object.assign({
    best: 0, wins: 0, kills: 0, bestTime: 0,
    matches: 0, bestCombo: 0, totalOrbs: 0, totalSkills: 0,
    kingKills: 0, winStreak: 0, curStreak: 0, countriesWon: []
}, safeGet('cb_stats_v2', {}));
// 存檔損毀時回復為安全值，避免整個遊戲無法啟動
for (const k of Object.keys(stats)) {
    if (k === 'countriesWon') continue;
    const n = Math.floor(Number(stats[k]));
    stats[k] = Number.isFinite(n) && n > 0 ? n : 0;
}
if (!Array.isArray(stats.countriesWon)) stats.countriesWon = [];
function safeGetArray(key, fallback) {
    const v = safeGet(key, fallback);
    return Array.isArray(v) ? v : fallback;
}
let unlockedAchs = new Set(safeGetArray('cb_achs_v2', []));
let favorites = new Set(safeGetArray('cb_favs_v2', ['TW', 'JP', 'US', 'GB-WLS']));
function saveStats() { safeSet('cb_stats_v2', stats); }
function saveAchs() { safeSet('cb_achs_v2', Array.from(unlockedAchs)); }
function saveFavs() { safeSet('cb_favs_v2', Array.from(favorites)); }

const MAX_BALL_R = 120; // 角色半徑上限（所有成長來源共用）
const HARD_DIFF_IDS = new Set(['extreme','expert','master','grandm','nightmare','hell','inferno','legend','mythic','chaos','crazy','abyss','impossible']);
const ACHIEVEMENTS = [
    { id: 'first_win',   icon: '🏆', name: '初嚐勝果',     desc: '贏得第 1 場大亂鬥',        check: s => s.wins >= 1 },
    { id: 'streak_3',    icon: '🔥', name: '三連霸業',     desc: '達成 3 場連勝',            check: s => s.winStreak >= 3 },
    { id: 'combo_3',     icon: '⚡', name: '連殺達人',     desc: '單局達成 3 連殺',          check: s => s.bestCombo >= 3 },
    { id: 'combo_5',     icon: '🌪️', name: '連殺暴走',     desc: '單局達成 5 連殺',          check: s => s.bestCombo >= 5 },
    { id: 'king_slayer', icon: '👑', name: '王者殺手',     desc: '擊敗 1 次皇冠霸主',        check: s => s.kingKills >= 1 },
    { id: 'king_5',      icon: '🗡️', name: '屠王傳奇',     desc: '累計擊敗 5 次霸主',        check: s => s.kingKills >= 5 },
    { id: 'orb_200',     icon: '⭐', name: '能量饕客',     desc: '累計吞噬 200 顆能量',      check: s => s.totalOrbs >= 200 },
    { id: 'skill_30',    icon: '🪄', name: '技能大師',     desc: '累計施放 30 次技能',       check: s => s.totalSkills >= 30 },
    { id: 'kills_25',    icon: '💀', name: '百戰猛將',     desc: '累計吞噬 25 顆國家球',     check: s => s.kills >= 25 },
    { id: 'fav_5',       icon: '💖', name: '收藏玩家',     desc: '收藏 5 個最愛外觀',        check: () => favorites.size >= 5 },
    { id: 'world_3',     icon: '🌍', name: '環遊世界',     desc: '用 3 個不同外觀奪勝',      check: s => s.countriesWon.length >= 3 },
    { id: 'chaos_win',   icon: '🌀', name: '混沌之主',     desc: '於「極限」以上難度奪勝',   check: () => false }
];

// 按鍵與對戰設定（自動校正防跑位／隱形）
const DEFAULT_SETTINGS = {
    moveMode: 'dpad',
    preset: 'right',
    scale: 100,
    opacity: 90,
    customPos: {},
    autoQ: false,
    autoE: false,
    autoDash: false,
    aiSkills: true,
    shrinkZone: false,
    events: true,
    attract: true,
    sfx: true,
    vibrate: true,
    aimLine: true,
    threatRing: true,
    highQuality: true,
    customAttractA: '',
    customAttractB: ''
};
function loadSettings() {
    const raw = safeGet('cb_settings_v2', {});
    const s = Object.assign({}, DEFAULT_SETTINGS, raw && typeof raw === 'object' ? raw : {});
    if (!['dpad', 'joystick', 'follow'].includes(s.moveMode)) s.moveMode = 'dpad';
    if (!['right', 'left', 'center'].includes(s.preset)) s.preset = 'right';
    if (s.scale > 0 && s.scale <= 2.5) s.scale = Math.round(s.scale * 100);
    if (s.opacity > 0 && s.opacity <= 1) s.opacity = Math.round(s.opacity * 100);
    s.scale = clamp(Number(s.scale) || 100, 80, 140);
    s.opacity = clamp(Number(s.opacity) || 90, 35, 100);
    s.customPos = (s.customPos && typeof s.customPos === 'object') ? Object.assign({}, s.customPos) : {};
    return s;
}
let settings = loadSettings();
function saveSettings() { safeSet('cb_settings_v2', settings); }

function haptic(ms = 18) {
    if (!settings.vibrate) return;
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch {}
}

// Web Audio 合成音效（零外部音源）
let audioCtx = null;
function unlockAudio() {
    if (!settings.sfx) return;
    try {
        if (!audioCtx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) audioCtx = new AC();
        }
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    } catch {}
}
function tone(freq, endFreq, dur = 0.1, type = 'sine', vol = 0.08) {
    if (!settings.sfx || !audioCtx || audioCtx.state !== 'running') return;
    try {
        const t = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t);
        if (endFreq && endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(g); g.connect(audioCtx.destination);
        osc.start(t); osc.stop(t + dur + 0.01);
    } catch {}
}
const sfx = {
    eat: () => tone(520, 760, 0.06, 'triangle', 0.045),
    star: () => { tone(780, 1180, 0.12, 'sine', 0.08); setTimeout(() => tone(1040, 1560, 0.14, 'triangle', 0.07), 55); },
    dash: () => tone(240, 110, 0.12, 'sawtooth', 0.06),
    tp: () => { tone(320, 980, 0.14, 'sine', 0.08); setTimeout(() => tone(980, 420, 0.1, 'triangle', 0.06), 60); },
    shrink: () => tone(660, 190, 0.22, 'sawtooth', 0.07),
    resize: () => { tone(380, 620, 0.1, 'square', 0.045); setTimeout(() => tone(620, 260, 0.14, 'triangle', 0.055), 80); },
    item: () => tone(420, 260, 0.09, 'triangle', 0.06),
    hit: () => tone(180, 80, 0.11, 'square', 0.065),
    kill: () => { tone(392, 523, 0.1, 'triangle', 0.08); setTimeout(() => tone(523, 784, 0.16, 'triangle', 0.09), 75); },
    win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, f * 1.01, 0.22, 'triangle', 0.09), i * 110)); },
    heart: () => tone(680, 860, 0.12, 'sine', 0.04),
    bounce: () => tone(150, 95, 0.06, 'sine', 0.04),
    powerup: () => { tone(587, 880, 0.09, 'triangle', 0.07); setTimeout(() => tone(880, 1318, 0.16, 'sine', 0.08), 55); },
    event: () => { [440, 554, 659].forEach((f, i) => setTimeout(() => tone(f, f * 1.04, 0.15, 'triangle', 0.065), i * 70)); },
    showdown: () => { tone(260, 520, 0.22, 'sawtooth', 0.06); setTimeout(() => tone(520, 390, 0.24, 'triangle', 0.065), 140); },
    ach: () => { [523, 659, 784, 987, 1046].forEach((f, i) => setTimeout(() => tone(f, f, 0.14, 'sine', 0.075), i * 65)); }
};


/* =========================================================
   6. 24 張競技場地圖（14 張真實輪廓 + 10 張經典地圖）
========================================================= */
const MAPS = [
    {
        id: 'taiwan', name: '台灣本島', cat: 'real', w: 2200, h: 2800,
        bg: '#0c4a6e', land: '#15803d', border: '#bbf7d0', surf: 'rgba(125,211,252,0.38)', particle: 'sakura', obsTheme: 'mountain',
        poly: [[0.56,0.06],[0.67,0.12],[0.71,0.23],[0.66,0.39],[0.65,0.55],[0.57,0.75],[0.49,0.92],[0.40,0.89],[0.31,0.74],[0.27,0.58],[0.29,0.40],[0.36,0.23],[0.45,0.11]],
        obs: [[0.52,0.40,0.045],[0.49,0.60,0.04]]
    },
    {
        id: 'britain', name: '不列顛群島', cat: 'real', w: 2600, h: 2600,
        bg: '#0f2942', land: '#166534', border: '#86efac', surf: 'rgba(186,230,253,0.35)', particle: 'rain', obsTheme: 'mountain',
        poly: [[0.46,0.08],[0.59,0.14],[0.63,0.28],[0.69,0.44],[0.77,0.61],[0.75,0.76],[0.62,0.83],[0.42,0.88],[0.27,0.84],[0.26,0.66],[0.32,0.48],[0.36,0.29],[0.39,0.14]],
        obs: [[0.50,0.36,0.045],[0.52,0.66,0.04]]
    },
    {
        id: 'japan', name: '日本列島', cat: 'real', w: 2600, h: 2600,
        bg: '#0c3559', land: '#2f855a', border: '#fbcfe8', surf: 'rgba(244,114,182,0.28)', particle: 'sakura', obsTheme: 'sakura',
        poly: [[0.73,0.09],[0.86,0.17],[0.80,0.31],[0.72,0.47],[0.66,0.62],[0.52,0.74],[0.31,0.85],[0.18,0.80],[0.24,0.66],[0.42,0.54],[0.53,0.41],[0.60,0.26]],
        obs: [[0.60,0.52,0.045]]
    },
    {
        id: 'asia', name: '亞洲大陸', cat: 'real', w: 2800, h: 2600,
        bg: '#0b2545', land: '#3f6212', border: '#bef264', surf: 'rgba(134,239,172,0.32)', particle: 'sparkle', obsTheme: 'mountain',
        poly: [[0.14,0.20],[0.36,0.10],[0.66,0.12],[0.90,0.22],[0.86,0.42],[0.78,0.60],[0.66,0.74],[0.55,0.84],[0.42,0.82],[0.34,0.70],[0.20,0.74],[0.09,0.58],[0.08,0.36]],
        obs: [[0.46,0.44,0.06],[0.68,0.34,0.045]]
    },
    {
        id: 'europe', name: '歐洲大陸', cat: 'real', w: 2600, h: 2600,
        bg: '#0e2948', land: '#15803d', border: '#bbf7d0', surf: 'rgba(147,197,253,0.35)', particle: 'sparkle', obsTheme: 'mountain',
        poly: [[0.24,0.24],[0.48,0.12],[0.78,0.16],[0.90,0.38],[0.84,0.68],[0.66,0.84],[0.46,0.80],[0.30,0.88],[0.12,0.76],[0.10,0.54],[0.16,0.38]],
        obs: [[0.48,0.48,0.055]]
    },
    {
        id: 'africa', name: '非洲大陸', cat: 'real', w: 2600, h: 2800,
        bg: '#0a335c', land: '#b45309', border: '#fde68a', surf: 'rgba(253,224,71,0.30)', particle: 'sand', obsTheme: 'oasis',
        poly: [[0.18,0.14],[0.42,0.09],[0.68,0.14],[0.84,0.32],[0.86,0.46],[0.74,0.64],[0.64,0.84],[0.50,0.92],[0.38,0.78],[0.32,0.56],[0.16,0.48],[0.09,0.34]],
        obs: [[0.50,0.36,0.05],[0.52,0.64,0.045]]
    },
    {
        id: 'north_america', name: '北美洲大陸', cat: 'real', w: 2800, h: 2800,
        bg: '#0a2540', land: '#166534', border: '#86efac', surf: 'rgba(125,211,252,0.35)', particle: 'snow', obsTheme: 'mountain',
        poly: [[0.08,0.18],[0.24,0.10],[0.46,0.12],[0.56,0.22],[0.68,0.12],[0.84,0.22],[0.86,0.38],[0.74,0.54],[0.72,0.68],[0.62,0.62],[0.54,0.72],[0.58,0.82],[0.46,0.90],[0.32,0.78],[0.22,0.58],[0.16,0.38]],
        obs: [[0.34,0.42,0.05],[0.64,0.38,0.045]]
    },
    {
        id: 'south_america', name: '南美洲大陸', cat: 'real', w: 2800, h: 2800,
        bg: '#083344', land: '#15803d', border: '#bef264', surf: 'rgba(110,231,183,0.34)', particle: 'sparkle', obsTheme: 'oasis',
        poly: [[0.28,0.10],[0.48,0.09],[0.72,0.22],[0.88,0.36],[0.80,0.56],[0.66,0.72],[0.54,0.90],[0.38,0.91],[0.30,0.72],[0.26,0.52],[0.14,0.36],[0.20,0.22]],
        obs: [[0.52,0.44,0.055]]
    },
    {
        id: 'americas', name: '美洲大陸', cat: 'real', w: 2600, h: 3000,
        bg: '#082f49', land: '#166534', border: '#86efac', surf: 'rgba(125,211,252,0.3)', particle: 'sparkle', obsTheme: 'mountain',
        poly: [[0.14,0.08],[0.52,0.06],[0.80,0.16],[0.72,0.34],[0.58,0.46],[0.64,0.54],[0.84,0.66],[0.74,0.82],[0.56,0.94],[0.40,0.90],[0.38,0.72],[0.30,0.58],[0.38,0.46],[0.22,0.34],[0.12,0.20]],
        obs: [[0.46,0.24,0.045],[0.58,0.72,0.045]]
    },
    {
        id: 'oceania', name: '大洋洲', cat: 'real', w: 2600, h: 2400,
        bg: '#075985', land: '#c2410c', border: '#fed7aa', surf: 'rgba(56,189,248,0.38)', particle: 'bubbles', obsTheme: 'coral',
        poly: [[0.16,0.34],[0.34,0.16],[0.52,0.16],[0.60,0.28],[0.68,0.14],[0.84,0.36],[0.88,0.60],[0.78,0.82],[0.58,0.84],[0.44,0.70],[0.28,0.78],[0.12,0.62]],
        obs: [[0.50,0.50,0.055]]
    },
    {
        id: 'antarctica', name: '南極洲大陸', cat: 'real', w: 2800, h: 2800,
        bg: '#0c2d48', land: '#dbeafe', border: '#ffffff', surf: 'rgba(224,242,254,0.45)', particle: 'snow', obsTheme: 'ice',
        poly: [[0.14,0.12],[0.30,0.24],[0.46,0.16],[0.68,0.14],[0.84,0.26],[0.90,0.48],[0.84,0.70],[0.68,0.86],[0.46,0.88],[0.30,0.80],[0.16,0.68],[0.12,0.48],[0.22,0.34],[0.10,0.22]],
        obs: [[0.44,0.42,0.055],[0.64,0.58,0.05]]
    },
    {
        id: 'australia', name: '澳洲大陸', cat: 'real', w: 2800, h: 2400,
        bg: '#075985', land: '#b45309', border: '#fde68a', surf: 'rgba(56,189,248,0.42)', particle: 'sand', obsTheme: 'oasis',
        poly: [[0.12,0.42],[0.24,0.20],[0.44,0.14],[0.52,0.24],[0.62,0.10],[0.76,0.22],[0.88,0.48],[0.84,0.72],[0.72,0.86],[0.62,0.76],[0.46,0.70],[0.30,0.76],[0.14,0.78],[0.10,0.60]],
        obs: [[0.48,0.44,0.055],[0.72,0.50,0.04]]
    },
    {
        id: 'iceland', name: '冰島火冰', cat: 'real', w: 2500, h: 2200,
        bg: '#0f172a', land: '#cbd5e1', border: '#7dd3fc', surf: 'rgba(125,211,252,0.38)', particle: 'snow', obsTheme: 'lava',
        poly: [[0.12,0.30],[0.28,0.18],[0.52,0.16],[0.74,0.20],[0.90,0.36],[0.86,0.56],[0.72,0.74],[0.50,0.82],[0.28,0.78],[0.14,0.66],[0.10,0.48]],
        obs: [[0.38,0.48,0.05],[0.66,0.44,0.048]]
    },
    {
        id: 'sea', name: '東南亞半島', cat: 'real', w: 2600, h: 2600,
        bg: '#083344', land: '#15803d', border: '#a7f3d0', surf: 'rgba(45,212,191,0.38)', particle: 'bubbles', obsTheme: 'coral',
        poly: [[0.24,0.12],[0.56,0.10],[0.76,0.22],[0.84,0.42],[0.72,0.62],[0.58,0.56],[0.52,0.74],[0.46,0.90],[0.32,0.86],[0.28,0.68],[0.34,0.48],[0.18,0.40],[0.16,0.24]],
        obs: [[0.52,0.32,0.048],[0.38,0.68,0.036]]
    },
    { id: 'grass', name: '青青草原', cat: 'classic', w: 2400, h: 2400, bg: '#064e3b', land: '#16a34a', border: '#bbf7d0', particle: 'sparkle', obsTheme: 'oasis', obs: [[0.3,0.3,0.05],[0.7,0.3,0.05],[0.3,0.7,0.05],[0.7,0.7,0.05]] },
    { id: 'desert', name: '撒哈拉沙漠', cat: 'classic', w: 2400, h: 2400, bg: '#78350f', land: '#d97706', border: '#fef08a', particle: 'sand', obsTheme: 'oasis', obs: [[0.5,0.25,0.055],[0.5,0.75,0.055],[0.25,0.5,0.045],[0.75,0.5,0.045]] },
    { id: 'ice', name: '極地冰原', cat: 'classic', w: 2400, h: 2400, bg: '#0c4a6e', land: '#e0f2fe', border: '#ffffff', particle: 'snow', obsTheme: 'ice', obs: [[0.5,0.5,0.07],[0.28,0.28,0.04],[0.72,0.72,0.04]] },
    { id: 'volcano', name: '熔岩火山', cat: 'classic', w: 2400, h: 2400, bg: '#450a0a', land: '#7f1d1d', border: '#fb923c', particle: 'ember', obsTheme: 'lava', obs: [[0.5,0.5,0.085],[0.25,0.7,0.045],[0.75,0.3,0.045]] },
    { id: 'ocean', name: '深海珊瑚', cat: 'classic', w: 2400, h: 2400, bg: '#082f49', land: '#0369a1', border: '#7dd3fc', particle: 'bubbles', obsTheme: 'coral', obs: [[0.32,0.45,0.05],[0.68,0.55,0.05],[0.5,0.24,0.04],[0.5,0.76,0.04]] },
    { id: 'space', name: '璀璨星空', cat: 'classic', w: 2400, h: 2400, bg: '#020617', land: '#0f172a', border: '#818cf8', particle: 'stars', obsTheme: 'space', obs: [[0.3,0.5,0.05],[0.7,0.5,0.05],[0.5,0.22,0.04]] },
    { id: 'sakura', name: '櫻花庭園', cat: 'classic', w: 2400, h: 2400, bg: '#831843', land: '#fbcfe8', border: '#f472b6', particle: 'sakura', obsTheme: 'sakura', obs: [[0.5,0.5,0.06],[0.26,0.26,0.04],[0.74,0.26,0.04],[0.26,0.74,0.04],[0.74,0.74,0.04]] },
    { id: 'cyber', name: '賽博霓虹', cat: 'classic', w: 2400, h: 2400, bg: '#09090b', land: '#18181b', border: '#22d3ee', particle: 'sparkle', obsTheme: 'cyber', obs: [[0.35,0.35,0.05],[0.65,0.35,0.05],[0.35,0.65,0.05],[0.65,0.65,0.05]] },
    { id: 'candy', name: '糖果樂園', cat: 'classic', w: 2400, h: 2400, bg: '#4c1d95', land: '#fdf4ff', border: '#f0abfc', particle: 'bubbles', obsTheme: 'coral', obs: [[0.5,0.5,0.065],[0.24,0.68,0.045],[0.76,0.32,0.045]] },
    { id: 'maze', name: '古代迷宮', cat: 'classic', w: 2500, h: 2500, bg: '#1e293b', land: '#475569', border: '#cbd5e1', particle: 'sand', obsTheme: 'mountain', obs: [[0.3,0.25,0.055],[0.7,0.25,0.055],[0.5,0.5,0.07],[0.3,0.75,0.055],[0.7,0.75,0.055],[0.2,0.5,0.045],[0.8,0.5,0.045]] }
];
const MAP_DICT = new Map(MAPS.map(m => [m.id, m]));

function getMapWorldPoly(m) {
    if (!m.poly) return null;
    if (!m._wp) m._wp = m.poly.map(([px, py]) => [px * m.w, py * m.h]);
    return m._wp;
}
function getMapWorldObs(m) {
    if (!m._wo) {
        const base = Math.min(m.w, m.h);
        m._wo = (m.obs || []).map(([ox, oy, or]) => ({ x: ox * m.w, y: oy * m.h, r: or * base }));
    }
    return m._wo;
}
function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const xi = poly[i][0], yi = poly[i][1];
        const xj = poly[j][0], yj = poly[j][1];
        const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-9) + xi);
        if (intersect) inside = !inside;
    }
    return inside;
}
function closestPointOnPoly(px, py, poly) {
    let bx = 0, by = 0, bestD2 = Infinity;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const ax = poly[j][0], ay = poly[j][1];
        const ex = poly[i][0] - ax, ey = poly[i][1] - ay;
        const t = clamp(((px - ax) * ex + (py - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const cx = ax + t * ex, cy = ay + t * ey;
        const d2 = (px - cx) * (px - cx) + (py - cy) * (py - cy);
        if (d2 < bestD2) { bestD2 = d2; bx = cx; by = cy; }
    }
    return { x: bx, y: by, d: Math.sqrt(bestD2) };
}
function randomValidPoint(m, r = 34) {
    const poly = getMapWorldPoly(m);
    const obs = getMapWorldObs(m);
    for (let tries = 0; tries < 140; tries++) {
        const x = rand(m.w * 0.14, m.w * 0.86);
        const y = rand(m.h * 0.14, m.h * 0.86);
        if (poly && !pointInPoly(x, y, poly)) continue;
        if (poly && closestPointOnPoly(x, y, poly).d < r + 14) continue;
        let hit = false;
        for (const o of obs) if (dist(x, y, o.x, o.y) < o.r + r + 12) { hit = true; break; }
        if (!hit) return { x, y };
    }
    return { x: m.w * 0.5, y: m.h * 0.5 };
}

/* =========================================================
   7. 20 種難度階梯
========================================================= */
const DIFFICULTIES = [
    { id: 'newbie',    name: '新手',       bots: 6,  orbs: 75,  aiSpd: 0.55, skillRate: 0.10, color: 'text-emerald-300' },
    { id: 'casual',    name: '休閒',       bots: 8,  orbs: 80,  aiSpd: 0.65, skillRate: 0.15, color: 'text-emerald-200' },
    { id: 'easy',      name: '簡單',       bots: 10, orbs: 85,  aiSpd: 0.72, skillRate: 0.22, color: 'text-lime-300' },
    { id: 'normal',    name: '普通',       bots: 12, orbs: 90,  aiSpd: 0.82, skillRate: 0.30, color: 'text-sky-300' },
    { id: 'advanced',  name: '進階',       bots: 14, orbs: 95,  aiSpd: 0.88, skillRate: 0.36, color: 'text-sky-200' },
    { id: 'hard',      name: '困難',       bots: 16, orbs: 100, aiSpd: 0.94, skillRate: 0.44, color: 'text-blue-300' },
    { id: 'veryhard',  name: '非常困難',   bots: 18, orbs: 105, aiSpd: 0.98, skillRate: 0.50, color: 'text-indigo-300' },
    { id: 'extreme',   name: '極限',       bots: 20, orbs: 110, aiSpd: 1.03, skillRate: 0.56, color: 'text-violet-300' },
    { id: 'expert',    name: '專家',       bots: 22, orbs: 115, aiSpd: 1.06, skillRate: 0.62, color: 'text-purple-300' },
    { id: 'master',    name: '大師',       bots: 24, orbs: 120, aiSpd: 1.10, skillRate: 0.68, color: 'text-fuchsia-300' },
    { id: 'grandm',    name: '宗師',       bots: 26, orbs: 125, aiSpd: 1.13, skillRate: 0.72, color: 'text-amber-300' },
    { id: 'nightmare', name: '噩夢',       bots: 28, orbs: 130, aiSpd: 1.17, skillRate: 0.78, color: 'text-amber-400' },
    { id: 'hell',      name: '🔥 地獄',    bots: 30, orbs: 135, aiSpd: 1.21, skillRate: 0.82, color: 'text-orange-400' },
    { id: 'inferno',   name: '🌋 煉獄',    bots: 32, orbs: 140, aiSpd: 1.25, skillRate: 0.86, color: 'text-orange-500' },
    { id: 'legend',    name: '👑 傳說',    bots: 34, orbs: 142, aiSpd: 1.28, skillRate: 0.90, color: 'text-yellow-300' },
    { id: 'mythic',    name: '⚡ 神話',    bots: 36, orbs: 148, aiSpd: 1.32, skillRate: 0.94, color: 'text-rose-300' },
    { id: 'chaos',     name: '🌀 混沌',    bots: 38, orbs: 152, aiSpd: 1.36, skillRate: 0.97, color: 'text-rose-400' },
    { id: 'crazy',     name: '🤪 瘋狂',    bots: 38, orbs: 160, aiSpd: 1.40, skillRate: 1.00, color: 'text-pink-400' },
    { id: 'abyss',     name: '💀 無間',    bots: 40, orbs: 155, aiSpd: 1.44, skillRate: 1.00, color: 'text-red-400' },
    { id: 'impossible',name: '不可能',     bots: 40, orbs: 160, aiSpd: 1.48, skillRate: 1.00, color: 'text-red-500' }
];
const DIFF_DICT = new Map(DIFFICULTIES.map(d => [d.id, d]));

/* =========================================================
   8. 選單狀態、遊戲狀態與 UI 參照
========================================================= */
let selectedEntityId = 'TW';
let selectedQOverride = null;
let selectedMapId = 'taiwan';
let selectedDiffId = 'normal';
let activeCat = 'all';
let activeMapCat = 'all';
let bondTargetId = '';
let bondMode = 'auto';

let editingLayout = false;
let gameState = 'MENU'; // MENU | PLAYING | PAUSED | GAMEOVER

let currentMap = MAP_DICT.get('taiwan');
let currentDiff = DIFF_DICT.get('normal');
let balls = [], orbs = [], powerups = [], projectiles = [], traps = [], particles = [], ambientParticles = [], bondLinks = [], effects = [], floatingTexts = [];
let player = null;
let elapsed = 0, kills = 0, combo = 0, comboTimer = 0, score = 0;
let matchMaxCombo = 0, matchOrbs = 0, matchSkills = 0, matchKings = 0;
let finalThreeAnnounced = false, finalTwoAnnounced = false;
let shake = 0, camX = 0, camY = 0, camZoom = 1;
let shrinkRadius = 9999, shrinkMaxRadius = 9999, nextEventTimer = 22;
let bannerTimer = 0, feedItems = [];
let hudAccum = 0, minimapAccum = 0;
let lastFrameTime = 0, rafId = 0;
let viewW = window.innerWidth, viewH = window.innerHeight, viewDpr = 1;

const CATS = [
    { id: 'all', name: '全部' },
    { id: 'fav', name: '⭐ 收藏' },
    { id: 'country', name: '主權國家' },
    { id: 'history', name: '歷史帝國' },
    { id: 'territory', name: '海外領土' },
    { id: 'tw', name: '台灣縣市' },
    { id: 'jp', name: '日本都道府縣' },
    { id: 'kr', name: '韓國道市' },
    { id: 'us', name: '美國州' },
    { id: 'ca', name: '加拿大省' },
    { id: 'mx', name: '墨西哥州' },
    { id: 'br', name: '巴西州' },
    { id: 'ar', name: '阿根廷州' },
    { id: 'de', name: '德國州' },
    { id: 'at', name: '奧地利州' },
    { id: 'ch', name: '瑞士州' },
    { id: 'es', name: '西班牙州' },
    { id: 'au', name: '澳洲州' },
    { id: 'my', name: '馬來西亞州' },
    { id: 'cn', name: '中國省' },
    { id: 'ru', name: '俄羅斯州' },
    { id: 'in', name: '印度邦省' }
];

const els = {
    canvas: document.getElementById('gameCanvas'),
    minimap: document.getElementById('minimapCanvas'),
    menu: document.getElementById('menuScreen'),
    hud: document.getElementById('hudLayer'),
    controls: document.getElementById('controlsLayer'),
    editBanner: document.getElementById('editBanner'),
    pauseModal: document.getElementById('pauseModal'),
    gameOver: document.getElementById('gameOverScreen'),
    settingsModal: document.getElementById('settingsModal'),
    settingsInGameBtns: document.getElementById('settingsInGameBtns'),
    ctrlDpad: document.getElementById('ctrlDpad'),
    ctrlQ: document.getElementById('ctrlQ'),
    ctrlE: document.getElementById('ctrlE'),
    ctrlDash: document.getElementById('ctrlDash'),
    dpadUp: document.getElementById('dpadUp'),
    dpadDown: document.getElementById('dpadDown'),
    dpadLeft: document.getElementById('dpadLeft'),
    dpadRight: document.getElementById('dpadRight'),
    bannerToast: document.getElementById('bannerToast'),
    killFeed: document.getElementById('killFeed')
};
const ctx = els.canvas.getContext('2d');
const mctx = els.minimap.getContext('2d');

function showBanner(text, colorCls = 'bg-amber-400 text-slate-950') {
    els.bannerToast.textContent = text;
    els.bannerToast.className = `px-3.5 py-1 rounded-full font-black text-xs sm:text-sm shadow-lg whitespace-nowrap ${colorCls}`;
    els.bannerToast.classList.remove('hidden');
    bannerTimer = 2.6;
}
function pushFeed(text) {
    feedItems.unshift({ text, t: 4.5 });
    if (feedItems.length > 3) feedItems.pop();
    els.killFeed.innerHTML = feedItems.map(f => `<div class="px-2 py-0.5 rounded bg-slate-950/65 text-slate-100">${f.text}</div>`).join('');
}
function addFloatingText(x, y, text, color = '#ffffff', size = 16) {
    if (floatingTexts.length > 48) floatingTexts.shift();
    floatingTexts.push({ x, y, text, color, size, vy: -58, life: 0.95, max: 0.95 });
}
function checkAchievements(extraId = null) {
    let newly = [];
    for (const a of ACHIEVEMENTS) {
        if (unlockedAchs.has(a.id)) continue;
        if (a.id === extraId || a.check(stats)) {
            unlockedAchs.add(a.id);
            newly.push(a);
        }
    }
    if (newly.length) {
        saveAchs();
        sfx.ach();
        const latest = newly[newly.length - 1];
        if (gameState === 'PLAYING') showBanner(`🏅 解鎖成就：${latest.icon} ${latest.name}！`, 'bg-amber-300 text-slate-950');
        else pushFeed(`🏅 已解鎖：${latest.icon} ${latest.name}`);
        const cnt = document.getElementById('btnAchCount');
        if (cnt) cnt.textContent = `${unlockedAchs.size}/${ACHIEVEMENTS.length}`;
    }
}

/* =========================================================
   9. 選單繪製（延遲繪製縮圖，698 顆依然秒開順暢）
========================================================= */
let flagObserver = null;
function initFlagObserver() {
    if (flagObserver) flagObserver.disconnect();
    if (!('IntersectionObserver' in window)) { flagObserver = null; return; }
    flagObserver = new IntersectionObserver((entries) => {
        for (const en of entries) {
            if (!en.isIntersecting) continue;
            const cv = en.target;
            flagObserver.unobserve(cv);
            if (cv.dataset.drawn) continue;
            const ent = ENTITY_MAP.get(cv.dataset.id);
            if (ent) {
                drawFlagThumb(cv, ent);
                cv.dataset.drawn = '1';
            }
        }
    }, { root: document.getElementById('entityGrid'), rootMargin: '120px' });
}

function renderCatTabs() {
    const bar = document.getElementById('catTabs');
    bar.innerHTML = '';
    for (const ct of CATS) {
        let count = 0;
        if (ct.id === 'all') count = ENTITIES.length;
        else if (ct.id === 'fav') count = favorites.size;
        else count = ENTITIES.filter(e => e.cat === ct.id).length;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap cursor-pointer ${
            activeCat === ct.id ? 'bg-sky-500 text-slate-950' : 'bg-slate-800/90 text-slate-300 border border-white/10'
        }`;
        btn.textContent = `${ct.name} (${count})`;
        btn.addEventListener('click', () => { activeCat = ct.id; renderCatTabs(); renderEntityGrid(); });
        bar.appendChild(btn);
    }
}

function renderEntityGrid() {
    const q = normStr(document.getElementById('searchInput').value);
    const grid = document.getElementById('entityGrid');
    const list = ENTITIES.filter(e => {
        if (activeCat === 'fav' && !favorites.has(e.id)) return false;
        if (activeCat !== 'all' && activeCat !== 'fav' && e.cat !== activeCat) return false;
        if (q && !e.aliases.includes(q)) return false;
        return true;
    });
    document.getElementById('entityCountBadge').textContent = `${list.length} 個`;
    grid.innerHTML = '';
    initFlagObserver();
    const frag = document.createDocumentFragment();
    for (const ent of list) {
        const card = document.createElement('div');
        card.className = `entity-card relative rounded-xl p-1.5 border border-white/10 bg-slate-900/75 flex flex-col items-center gap-1 cursor-pointer ${ent.id === selectedEntityId ? 'selected' : ''}`;
        const favBtn = document.createElement('button');
        favBtn.type = 'button';
        favBtn.className = 'absolute top-0.5 right-0.5 text-[11px] leading-none p-1 cursor-pointer';
        favBtn.textContent = favorites.has(ent.id) ? '⭐' : '☆';
        favBtn.style.color = favorites.has(ent.id) ? '#facc15' : '#64748b';
        favBtn.addEventListener('click', (ev) => {
            ev.stopPropagation();
            if (favorites.has(ent.id)) favorites.delete(ent.id); else favorites.add(ent.id);
            saveFavs();
            checkAchievements();
            favBtn.textContent = favorites.has(ent.id) ? '⭐' : '☆';
            favBtn.style.color = favorites.has(ent.id) ? '#facc15' : '#64748b';
            renderCatTabs();
            if (activeCat === 'fav') renderEntityGrid();
        });

        const cv = document.createElement('canvas');
        cv.width = 56; cv.height = 56;
        cv.className = 'w-11 h-11 rounded-full border border-white/25 bg-slate-800';
        cv.dataset.id = ent.id;
        if (flagObserver) flagObserver.observe(cv);
        else drawFlagThumb(cv, ent);

        const nameEl = document.createElement('div');
        nameEl.className = 'text-[10px] sm:text-[11px] font-bold text-center text-slate-100 leading-tight w-full truncate';
        nameEl.textContent = ent.name;

        card.append(favBtn, cv, nameEl);
        card.addEventListener('click', () => {
            selectedEntityId = ent.id;
            selectedQOverride = null;
            grid.querySelectorAll('.entity-card.selected').forEach(el => el.classList.remove('selected'));
            card.classList.add('selected');
            updatePreviewCards();
            unlockAudio(); sfx.eat();
        });
        frag.appendChild(card);
    }
    grid.appendChild(frag);
}

function updatePreviewCards() {
    const ent = ENTITY_MAP.get(selectedEntityId) || ENTITIES[0];
    const qId = selectedQOverride || ent.q;
    const qSkill = Q_SKILLS[qId] || Q_SKILLS.teleport;
    document.getElementById('prevQIcon').textContent = qSkill.icon;
    document.getElementById('prevQName').textContent = qSkill.name;
    document.getElementById('prevQDesc').textContent = qSkill.desc;
    document.getElementById('prevEIcon').textContent = ent.e.icon;
    document.getElementById('prevEName').textContent = ent.e.name;
    document.getElementById('prevEDesc').textContent = ent.e.desc;

    const classic = getClassicPartner(ent.id);
    const sumEl = document.getElementById('bondSummary');
    if (bondMode === 'auto') {
        if (classic && ENTITY_MAP.has(classic.partner)) {
            const pName = ENTITY_MAP.get(classic.partner).name;
            sumEl.textContent = classic.mode === 'mutual' ? `經典：與「${pName}」互相吸引` :
                (classic.mode === 'me_to_them' ? `經典：被「${pName}」吸引` : `經典：「${pName}」被我吸引`);
        } else {
            sumEl.textContent = '自動配對：開局一見鍾情';
        }
    } else {
        const tgt = ENTITY_MAP.get(bondTargetId);
        const tName = tgt ? tgt.name : '隨機國家';
        sumEl.textContent = bondMode === 'mutual' ? `與「${tName}」互相吸引` :
            (bondMode === 'me_to_them' ? `被「${tName}」吸引` : `「${tName}」被我吸引`);
    }
}

function populateBondSelects() {
    const sel = document.getElementById('bondTargetSelect');
    const cA = document.getElementById('customAttractA');
    const cB = document.getElementById('customAttractB');
    const optsHtml = ENTITIES.map(e => `<option value="${e.id}">${e.name}</option>`).join('');
    sel.innerHTML = `<option value="">-- 自動 / 隨機 --</option>` + optsHtml;
    cA.innerHTML = `<option value="">無指定</option>` + optsHtml;
    cB.innerHTML = `<option value="">無指定</option>` + optsHtml;
    cA.value = settings.customAttractA || '';
    cB.value = settings.customAttractB || '';
    sel.value = bondTargetId || '';
}

function drawMapThumbnail(cv, m) {
    const c = cv.getContext('2d');
    const w = cv.width, h = cv.height;
    c.fillStyle = m.bg;
    c.fillRect(0, 0, w, h);
    if (m.poly) {
        c.beginPath();
        m.poly.forEach(([px, py], i) => {
            if (i === 0) c.moveTo(px * w, py * h); else c.lineTo(px * w, py * h);
        });
        c.closePath();
        c.fillStyle = m.land; c.fill();
        c.strokeStyle = m.border; c.lineWidth = 2; c.stroke();
    } else {
        c.fillStyle = m.land;
        c.fillRect(4, 4, w - 8, h - 8);
        c.strokeStyle = m.border; c.lineWidth = 2; c.strokeRect(4, 4, w - 8, h - 8);
    }
    const base = Math.min(w, h);
    (m.obs || []).forEach(([ox, oy, or]) => {
        c.fillStyle = 'rgba(15,23,42,0.58)';
        c.beginPath(); c.arc(ox * w, oy * h, Math.max(2.5, or * base), 0, Math.PI * 2); c.fill();
    });
}

function renderMapGrid() {
    const grid = document.getElementById('mapGrid');
    grid.innerHTML = '';
    const realCount = MAPS.filter(m => m.cat === 'real').length;
    const classicCount = MAPS.length - realCount;
    document.getElementById('mapTotalCount').textContent = MAPS.length;
    document.getElementById('mapRealCount').textContent = realCount;
    document.getElementById('mapClassicCount').textContent = classicCount;
    const list = MAPS.filter(m => activeMapCat === 'all' || m.cat === activeMapCat);
    for (const m of list) {
        const card = document.createElement('div');
        card.className = `map-card rounded-xl p-1.5 border border-white/10 bg-slate-900/75 flex flex-col items-center gap-1 cursor-pointer ${m.id === selectedMapId ? 'selected' : ''}`;
        const cv = document.createElement('canvas');
        cv.width = 76; cv.height = 52;
        cv.className = 'w-full h-12 rounded-lg';
        drawMapThumbnail(cv, m);
        const lbl = document.createElement('div');
        lbl.className = 'text-[10px] font-bold text-slate-100 truncate w-full text-center';
        lbl.textContent = m.name;
        card.append(cv, lbl);
        card.addEventListener('click', () => {
            selectedMapId = m.id;
            grid.querySelectorAll('.map-card.selected').forEach(el => el.classList.remove('selected'));
            card.classList.add('selected');
            unlockAudio(); sfx.eat();
        });
        grid.appendChild(card);
    }
}

function renderDiffGrid() {
    const grid = document.getElementById('diffGrid');
    grid.innerHTML = '';
    for (const d of DIFFICULTIES) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `diff-card rounded-xl p-1.5 border border-white/10 bg-slate-900/75 text-center cursor-pointer flex flex-col items-center justify-center leading-tight ${d.id === selectedDiffId ? 'selected' : ''}`;
        card.innerHTML = `<span class="text-[11px] font-black ${d.color}">${d.name}</span><span class="text-[9px] text-slate-400 mt-0.5">${d.bots}球·${Math.round(d.aiSpd * 100)}%</span>`;
        card.addEventListener('click', () => {
            selectedDiffId = d.id;
            grid.querySelectorAll('.diff-card.selected').forEach(el => el.classList.remove('selected'));
            card.classList.add('selected');
            unlockAudio(); sfx.eat();
        });
        grid.appendChild(card);
    }
}

function refreshStatsUI() {
    document.getElementById('statBest').textContent = stats.best;
    document.getElementById('statWins').textContent = stats.wins;
    document.getElementById('statKills').textContent = stats.kills;
    document.getElementById('statTime').textContent = fmtTime(stats.bestTime);
    const achBtnCnt = document.getElementById('btnAchCount');
    if (achBtnCnt) achBtnCnt.textContent = `${unlockedAchs.size}/${ACHIEVEMENTS.length}`;
    const muteTxt = settings.sfx ? '🔊' : '🔇';
    document.getElementById('btnMute').textContent = muteTxt;
    document.getElementById('btnMenuMute').textContent = muteTxt;
}

function renderAchModal() {
    document.getElementById('achSummary').innerHTML = `
        <div><div class="text-slate-400">場數</div><strong class="text-white text-sm">${stats.matches}</strong></div>
        <div><div class="text-slate-400">勝場</div><strong class="text-emerald-300 text-sm">${stats.wins}</strong></div>
        <div><div class="text-slate-400">最佳連勝</div><strong class="text-amber-300 text-sm">${stats.winStreak}</strong></div>
        <div><div class="text-slate-400">最高連殺</div><strong class="text-rose-300 text-sm">${stats.bestCombo}</strong></div>
        <div><div class="text-slate-400">總吃球</div><strong class="text-lime-300 text-sm">${stats.totalOrbs}</strong></div>
        <div><div class="text-slate-400">解鎖</div><strong class="text-yellow-300 text-sm">${unlockedAchs.size}/${ACHIEVEMENTS.length}</strong></div>
    `;
    document.getElementById('achList').innerHTML = ACHIEVEMENTS.map(a => {
        const done = unlockedAchs.has(a.id);
        return `<div class="ach-card ${done ? 'unlocked' : 'opacity-60'} rounded-2xl p-2.5 flex items-center gap-2.5">
            <div class="text-2xl ${done ? '' : 'grayscale'}">${a.icon}</div>
            <div class="min-w-0 flex-1">
                <div class="text-xs font-black ${done ? 'text-amber-200' : 'text-slate-300'} flex items-center gap-1.5">
                    <span>${a.name}</span>${done ? '<span class="text-[10px] text-emerald-300">✓ 已解鎖</span>' : ''}
                </div>
                <div class="text-[10px] text-slate-400 truncate">${a.desc}</div>
            </div>
        </div>`;
    }).join('');
}

/* =========================================================
   10. 按鍵佈局、平板方向鍵、多點觸控（Pointer Events）
========================================================= */
const inputState = {
    dpadX: 0, dpadY: 0, dpadPointerId: null,
    joyActive: false, joyPointerId: null, joyStartX: 0, joyStartY: 0, joyX: 0, joyY: 0,
    followActive: false, followPointerId: null, followX: 0, followY: 0,
    mouseX: 0, mouseY: 0, mouseMoved: false,
    keys: new Set(),
    holdQ: false, holdE: false, holdDash: false,
    qPointerId: null, ePointerId: null, dashPointerId: null
};

function clearAllInputs() {
    inputState.dpadX = 0; inputState.dpadY = 0; inputState.dpadPointerId = null;
    inputState.joyActive = false; inputState.joyPointerId = null; inputState.joyX = 0; inputState.joyY = 0;
    inputState.followActive = false; inputState.followPointerId = null;
    inputState.mouseMoved = false;
    inputState.keys.clear();
    inputState.holdQ = false; inputState.holdE = false; inputState.holdDash = false;
    inputState.qPointerId = null; inputState.ePointerId = null; inputState.dashPointerId = null;
    els.ctrlQ.classList.remove('holding');
    els.ctrlE.classList.remove('holding');
    els.ctrlDash.classList.remove('holding');
    updateDpadHighlight();
}

function getDefaultPositions() {
    const w = window.innerWidth, h = window.innerHeight;
    const padX = Math.max(82, Math.min(115, w * 0.12));
    const padY = Math.max(96, Math.min(126, h * 0.17));
    if (settings.preset === 'left') {
        return {
            dpad: { x: w - padX, y: h - padY },
            dash: { x: 86, y: h - 86 },
            q:    { x: 186, y: h - 78 },
            e:    { x: 96, y: h - 188 }
        };
    }
    if (settings.preset === 'center') {
        return {
            dpad: { x: padX, y: h - padY },
            q:    { x: w * 0.5 - 92, y: h - 68 },
            dash: { x: w * 0.5, y: h - 78 },
            e:    { x: w * 0.5 + 92, y: h - 68 }
        };
    }
    return {
        dpad: { x: padX, y: h - padY },
        dash: { x: w - 84, y: h - 86 },
        q:    { x: w - 184, y: h - 74 },
        e:    { x: w - 92, y: h - 188 }
    };
}

function applyControlLayout() {
    const scale = clamp(settings.scale, 80, 140) / 100;
    const opacity = clamp(settings.opacity, 35, 100) / 100;
    const w = window.innerWidth, h = window.innerHeight;
    const defs = getDefaultPositions();
    const map = [
        ['dpad', els.ctrlDpad, 78],
        ['q', els.ctrlQ, 40],
        ['e', els.ctrlE, 40],
        ['dash', els.ctrlDash, 45]
    ];
    for (const [key, el, half] of map) {
        const custom = settings.customPos && settings.customPos[key];
        let x = defs[key].x, y = defs[key].y;
        if (custom && Number.isFinite(custom.rx) && Number.isFinite(custom.ry)) {
            x = custom.rx * w; y = custom.ry * h;
        }
        const m = Math.max(36, half * scale);
        x = clamp(x, m, Math.max(m, w - m));
        y = clamp(y, m, Math.max(m, h - m));
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.setProperty('--ctrl-scale', String(scale));
        el.style.setProperty('--ctrl-opacity', String(opacity));
    }
    els.ctrlDpad.style.display = (settings.moveMode === 'dpad') ? 'flex' : 'none';
}

function updateDpadHighlight() {
    els.dpadUp.classList.toggle('active', inputState.dpadY < -0.3);
    els.dpadDown.classList.toggle('active', inputState.dpadY > 0.3);
    els.dpadLeft.classList.toggle('active', inputState.dpadX < -0.3);
    els.dpadRight.classList.toggle('active', inputState.dpadX > 0.3);
}

function updateDpadFromPoint(clientX, clientY) {
    const rect = els.ctrlDpad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx, dy = clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d < 10) { inputState.dpadX = 0; inputState.dpadY = 0; updateDpadHighlight(); return; }
    const nx = dx / d, ny = dy / d;
    inputState.dpadX = Math.abs(nx) > 0.32 ? nx : 0;
    inputState.dpadY = Math.abs(ny) > 0.32 ? ny : 0;
    const len = Math.hypot(inputState.dpadX, inputState.dpadY);
    if (len > 0) { inputState.dpadX /= len; inputState.dpadY /= len; }
    updateDpadHighlight();
}

function bindControlElement(key, el, onPress, onRelease) {
    let dragging = false, dragPid = null;
    el.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        unlockAudio();
        try { el.setPointerCapture(e.pointerId); } catch {}
        if (editingLayout) { dragging = true; dragPid = e.pointerId; return; }
        onPress(e);
    });
    el.addEventListener('pointermove', (e) => {
        if (editingLayout && dragging && e.pointerId === dragPid) {
            e.preventDefault(); e.stopPropagation();
            const w = window.innerWidth, h = window.innerHeight;
            settings.customPos[key] = { rx: clamp(e.clientX / w, 0.04, 0.96), ry: clamp(e.clientY / h, 0.06, 0.95) };
            applyControlLayout();
            return;
        }
        if (!editingLayout && key === 'dpad' && e.pointerId === inputState.dpadPointerId) {
            e.preventDefault();
            updateDpadFromPoint(e.clientX, e.clientY);
        }
    });
    const endFn = (e) => {
        if (editingLayout && dragging && e.pointerId === dragPid) {
            dragging = false; dragPid = null;
            saveSettings();
            return;
        }
        onRelease(e);
    };
    el.addEventListener('pointerup', endFn);
    el.addEventListener('pointercancel', endFn);
}

bindControlElement('dpad', els.ctrlDpad,
    (e) => { inputState.dpadPointerId = e.pointerId; updateDpadFromPoint(e.clientX, e.clientY); },
    (e) => { if (e.pointerId === inputState.dpadPointerId) { inputState.dpadPointerId = null; inputState.dpadX = 0; inputState.dpadY = 0; updateDpadHighlight(); } }
);
bindControlElement('q', els.ctrlQ,
    (e) => { inputState.qPointerId = e.pointerId; inputState.holdQ = true; els.ctrlQ.classList.add('holding'); triggerPlayerQ(); },
    (e) => { if (e.pointerId === inputState.qPointerId) { inputState.qPointerId = null; inputState.holdQ = false; els.ctrlQ.classList.remove('holding'); } }
);
bindControlElement('e', els.ctrlE,
    (e) => { inputState.ePointerId = e.pointerId; inputState.holdE = true; els.ctrlE.classList.add('holding'); triggerPlayerE(); },
    (e) => { if (e.pointerId === inputState.ePointerId) { inputState.ePointerId = null; inputState.holdE = false; els.ctrlE.classList.remove('holding'); } }
);
bindControlElement('dash', els.ctrlDash,
    (e) => { inputState.dashPointerId = e.pointerId; inputState.holdDash = true; els.ctrlDash.classList.add('holding'); triggerPlayerDash(); },
    (e) => { if (e.pointerId === inputState.dashPointerId) { inputState.dashPointerId = null; inputState.holdDash = false; els.ctrlDash.classList.remove('holding'); } }
);

els.canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    if (gameState !== 'PLAYING' || editingLayout) return;
    if (e.pointerType === 'mouse') {
        inputState.mouseX = e.clientX; inputState.mouseY = e.clientY; inputState.mouseMoved = true;
        return;
    }
    if (settings.moveMode === 'joystick' && inputState.joyPointerId === null) {
        inputState.joyPointerId = e.pointerId;
        inputState.joyActive = true;
        inputState.joyStartX = e.clientX; inputState.joyStartY = e.clientY;
        inputState.joyX = 0; inputState.joyY = 0;
        try { els.canvas.setPointerCapture(e.pointerId); } catch {}
    } else if (settings.moveMode === 'follow' && inputState.followPointerId === null) {
        inputState.followPointerId = e.pointerId;
        inputState.followActive = true;
        inputState.followX = e.clientX; inputState.followY = e.clientY;
        try { els.canvas.setPointerCapture(e.pointerId); } catch {}
    }
});
els.canvas.addEventListener('pointermove', (e) => {
    if (gameState !== 'PLAYING') return;
    if (e.pointerType === 'mouse') {
        inputState.mouseX = e.clientX; inputState.mouseY = e.clientY; inputState.mouseMoved = true;
        return;
    }
    if (settings.moveMode === 'joystick' && e.pointerId === inputState.joyPointerId) {
        const dx = e.clientX - inputState.joyStartX, dy = e.clientY - inputState.joyStartY;
        const d = Math.hypot(dx, dy);
        if (d > 6) { inputState.joyX = dx / d; inputState.joyY = dy / d; }
    } else if (settings.moveMode === 'follow' && e.pointerId === inputState.followPointerId) {
        inputState.followX = e.clientX; inputState.followY = e.clientY;
    }
});
const endCanvasPtr = (e) => {
    if (e.pointerId === inputState.joyPointerId) { inputState.joyPointerId = null; inputState.joyActive = false; inputState.joyX = 0; inputState.joyY = 0; }
    if (e.pointerId === inputState.followPointerId) { inputState.followPointerId = null; inputState.followActive = false; }
};
els.canvas.addEventListener('pointerup', endCanvasPtr);
els.canvas.addEventListener('pointercancel', endCanvasPtr);

window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code) && gameState === 'PLAYING') {
        e.preventDefault();
    }
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    // 長按時系統會連續送出 keydown，切換類按鍵只認第一次
    if (e.repeat && ['KeyM', 'KeyP', 'Escape'].includes(code)) return;
    if (code === 'KeyM') { toggleMute(); return; }
    if (code === 'KeyP' || code === 'Escape') {
        if (!document.getElementById('achModal').classList.contains('hidden')) { document.getElementById('achModal').classList.add('hidden'); return; }
        if (!els.settingsModal.classList.contains('hidden')) { closeSettings(); return; }
        if (editingLayout) { exitEditLayout(); return; }
        if (gameState === 'PLAYING' || gameState === 'PAUSED') { togglePause(); return; }
    }
    inputState.keys.add(code);
    if (gameState === 'PLAYING') {
        unlockAudio();
        if (code === 'KeyQ') triggerPlayerQ();
        else if (code === 'KeyE') triggerPlayerE();
        else if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') triggerPlayerDash();
    }
});
window.addEventListener('keyup', (e) => inputState.keys.delete(e.code));
window.addEventListener('blur', clearAllInputs);
// 防止平板長按按鍵時跳出系統選單
[els.controls, els.canvas].forEach(el => el.addEventListener('contextmenu', (e) => e.preventDefault()));
document.addEventListener('visibilitychange', () => { if (document.hidden) clearAllInputs(); });

/* =========================================================
   11. 遊戲核心邏輯（生成、碰撞、技能、吸引、AI、更新迴圈）
========================================================= */
function initAmbientParticles() {
    ambientParticles = [];
    for (let i = 0; i < 42; i++) {
        ambientParticles.push({
            x: rand(0, currentMap.w), y: rand(0, currentMap.h),
            vx: rand(-18, 18),
            vy: currentMap.particle === 'rain' ? rand(260, 380) :
                ((currentMap.particle === 'snow' || currentMap.particle === 'sakura') ? rand(28, 65) : rand(-14, 14)),
            sz: rand(2.5, 5.5), phase: rand(0, Math.PI * 2)
        });
    }
}

function createBall(entity, x, y, r, isPlayer = false) {
    return {
        id: entity.id,
        entity,
        isPlayer,
        x, y,
        vx: 0, vy: 0,
        r, targetR: r,
        angle: rand(0, Math.PI * 2),
        alive: true,
        qType: isPlayer && selectedQOverride ? selectedQOverride : entity.q,
        qCd: 0, eCd: 0, dashCd: 0, qMaxCd: 5.5, eMaxCd: 3.2,
        dashTime: 0, shieldTime: isPlayer ? 2.2 : 0, speedTime: 0, slowTime: 0,
        sizeMod: 1, visualSizeMod: 1, sizeModTimer: 0, magnetTime: 0,
        squish: 0,
        trail: [],
        blush: 0, angry: false, scared: false,
        aiTimer: rand(0.4, 1.4), aiAngle: rand(0, Math.PI * 2),
        score: 0
    };
}

function randomSafePoint(m, r = 18) {
    if (!settings.shrinkZone || shrinkRadius >= shrinkMaxRadius * 0.95) return randomValidPoint(m, r);
    const poly = getMapWorldPoly(m);
    const obs = getMapWorldObs(m);
    const cx = m.w / 2, cy = m.h / 2;
    const maxR = Math.max(120, shrinkRadius * 0.88);
    for (let t = 0; t < 80; t++) {
        const a = rand(0, Math.PI * 2), d = Math.sqrt(Math.random()) * maxR;
        const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
        if (x < r || x > m.w - r || y < r || y > m.h - r) continue;
        if (poly && !pointInPoly(x, y, poly)) continue;
        let hit = false;
        for (const o of obs) if (dist(x, y, o.x, o.y) < o.r + r + 10) { hit = true; break; }
        if (!hit) return { x, y };
    }
    return randomValidPoint(m, r);
}

function spawnOrb(x, y, value = 1, isStar = false) {
    if (orbs.length > 260) return;
    const pos = (x !== undefined && y !== undefined) ? { x, y } : randomSafePoint(currentMap, 12);
    const palette = ['#f43f5e', '#38bdf8', '#facc15', '#4ade80', '#c084fc', '#fb923c'];
    orbs.push({
        x: pos.x, y: pos.y,
        r: isStar ? 10 : rand(5, 7.5),
        value,
        isStar,
        color: isStar ? '#fde047' : pick(palette),
        vx: 0, vy: 0, phase: rand(0, Math.PI * 2)
    });
}

// 隨機能量球：星星固定 4 分值，一般固定 1 分值（外觀與數值一致）
function spawnRandomOrb() {
    const star = Math.random() < 0.08;
    spawnOrb(undefined, undefined, star ? 4 : 1, star);
}

// 將噴飛的能量球留在陸地內、障礙物外，否則永遠吃不到又佔用數量上限
function keepOrbInside(ob) {
    const margin = 14;
    for (const o of getMapWorldObs(currentMap)) {
        const d = dist(ob.x, ob.y, o.x, o.y) || 1, minD = o.r + ob.r + 2;
        if (d < minD) {
            ob.x = o.x + (ob.x - o.x) / d * minD;
            ob.y = o.y + (ob.y - o.y) / d * minD;
        }
    }
    const poly = getMapWorldPoly(currentMap);
    if (!poly) {
        ob.x = clamp(ob.x, margin, currentMap.w - margin);
        ob.y = clamp(ob.y, margin, currentMap.h - margin);
        return;
    }
    const inside = pointInPoly(ob.x, ob.y, poly);
    const cp = closestPointOnPoly(ob.x, ob.y, poly);
    if (inside && cp.d >= margin) return;
    const len = cp.d || 1, sign = inside ? 1 : -1;
    ob.x = cp.x + sign * (ob.x - cp.x) / len * margin;
    ob.y = cp.y + sign * (ob.y - cp.y) / len * margin;
    ob.vx = 0; ob.vy = 0;
}

function spawnPowerup() {
    if (powerups.length >= 6) return;
    const types = [
        { type: 'shield', icon: '🛡️', color: '#38bdf8', name: '護盾' },
        { type: 'speed',  icon: '⚡', color: '#facc15', name: '加速' },
        { type: 'magnet', icon: '🧲', color: '#c084fc', name: '磁鐵' },
        { type: 'grow',   icon: '🍄', color: '#4ade80', name: '暴漲' },
        { type: 'cd',     icon: '⏱️', color: '#fb7185', name: '冷卻歸零' }
    ];
    const t = pick(types);
    const pos = randomSafePoint(currentMap, 26);
    powerups.push(Object.assign({ x: pos.x, y: pos.y, r: 17, life: 22, maxLife: 22, phase: rand(0, Math.PI * 2) }, t));
}

function resolveBallCollisions(b) {
    const poly = getMapWorldPoly(currentMap);
    const obs = getMapWorldObs(currentMap);
    const effR = Math.max(12, b.r * b.visualSizeMod);
    let hitHard = false;

    for (const o of obs) {
        const dx = b.x - o.x, dy = b.y - o.y;
        const d = Math.hypot(dx, dy) || 1;
        const minD = o.r + effR;
        if (d < minD) {
            const nx = dx / d, ny = dy / d;
            b.x = o.x + nx * minD;
            b.y = o.y + ny * minD;
            const vn = b.vx * nx + b.vy * ny;
            if (vn < 0) {
                if (vn < -170) hitHard = true;
                b.vx -= vn * nx * 1.15; b.vy -= vn * ny * 1.15;
            }
        }
    }

    if (poly) {
        const inside = pointInPoly(b.x, b.y, poly);
        const cp = closestPointOnPoly(b.x, b.y, poly);
        if (!inside || cp.d < effR) {
            const cx = currentMap.w / 2, cy = currentMap.h / 2;
            let nx = b.x - cp.x, ny = b.y - cp.y;
            let len = Math.hypot(nx, ny);
            if (!inside || len < 1) { nx = cx - cp.x; ny = cy - cp.y; len = Math.hypot(nx, ny) || 1; }
            nx /= len; ny /= len;
            b.x = cp.x + nx * (effR + 1.5);
            b.y = cp.y + ny * (effR + 1.5);
            const vn = b.vx * nx + b.vy * ny;
            if (vn < 0) {
                if (vn < -170) hitHard = true;
                b.vx -= vn * nx; b.vy -= vn * ny;
            }
        }
    } else {
        if (b.x < effR) { b.x = effR; if (b.vx < 0) { if (b.vx < -170) hitHard = true; b.vx = 0; } }
        if (b.x > currentMap.w - effR) { b.x = currentMap.w - effR; if (b.vx > 0) { if (b.vx > 170) hitHard = true; b.vx = 0; } }
        if (b.y < effR) { b.y = effR; if (b.vy < 0) { if (b.vy < -170) hitHard = true; b.vy = 0; } }
        if (b.y > currentMap.h - effR) { b.y = currentMap.h - effR; if (b.vy > 0) { if (b.vy > 170) hitHard = true; b.vy = 0; } }
    }
    if (hitHard) {
        b.squish = Math.min(0.28, b.squish + 0.16);
        if (b.isPlayer) sfx.bounce();
    }
}

function addParticles(x, y, color, count = 10, speed = 150) {
    if (particles.length > 220) return;
    for (let i = 0; i < count; i++) {
        const a = rand(0, Math.PI * 2), sp = rand(speed * 0.25, speed);
        particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: rand(2.5, 5.5), color, life: rand(0.28, 0.55), maxLife: 0.55 });
    }
}

function dropOrbsFromBall(b, count, totalVal) {
    const val = Math.max(1, totalVal / count);
    for (let i = 0; i < count; i++) {
        const a = rand(0, Math.PI * 2);
        const sp = rand(140, 280);
        if (orbs.length > 280) break;
        orbs.push({
            x: clamp(b.x + Math.cos(a) * 16, 20, currentMap.w - 20),
            y: clamp(b.y + Math.sin(a) * 16, 20, currentMap.h - 20),
            r: val >= 3 ? 9 : 6,
            value: val,
            isStar: val >= 4,
            color: val >= 4 ? '#fde047' : '#fb923c',
            vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            phase: rand(0, Math.PI * 2)
        });
    }
}

function castQ(b) {
    if (!b.alive || b.qCd > 0) return false;
    const sk = Q_SKILLS[b.qType] || Q_SKILLS.teleport;
    b.qCd = sk.cd;
    b.qMaxCd = sk.cd;
    if (b.isPlayer) matchSkills++;

    if (b.qType === 'teleport') {
        const distJump = 260;
        const oldX = b.x, oldY = b.y;
        b.x = clamp(b.x + Math.cos(b.angle) * distJump, 40, currentMap.w - 40);
        b.y = clamp(b.y + Math.sin(b.angle) * distJump, 40, currentMap.h - 40);
        resolveBallCollisions(b);
        b.shieldTime = Math.max(b.shieldTime, 0.85);
        b.squish = 0.24;
        effects.push({ type: 'tp', x1: oldX, y1: oldY, x2: b.x, y2: b.y, life: 0.35, max: 0.35, color: '#818cf8' });
        effects.push({ type: 'ring', x: b.x, y: b.y, r: 90, life: 0.3, max: 0.3, color: '#a5b4fc' });
        addParticles(b.x, b.y, '#a5b4fc', 16, 220);
        if (b.isPlayer) { sfx.tp(); haptic(22); addFloatingText(b.x, b.y - 30, '瞬移!', '#c7d2fe', 16); }
    } else if (b.qType === 'shrink' || b.qType === 'resize') {
        const radius = 290;
        const isShrink = b.qType === 'shrink';
        b.squish = 0.2;
        effects.push({ type: 'ring', x: b.x, y: b.y, r: radius, life: 0.42, max: 0.42, color: isShrink ? '#38bdf8' : '#e879f9' });
        let hitCount = 0;
        for (const t of balls) {
            if (!t.alive || t === b || t.shieldTime > 0) continue;
            const d = dist(b.x, b.y, t.x, t.y);
            if (d <= radius + t.r * t.sizeMod) {
                hitCount++;
                effects.push({ type: 'beam', x1: b.x, y1: b.y, x2: t.x, y2: t.y, life: 0.38, max: 0.38, color: isShrink ? '#38bdf8' : '#e879f9' });
                if (isShrink || Math.random() < 0.6) {
                    t.sizeMod = 0.6; t.sizeModTimer = 5.0; t.slowTime = Math.max(t.slowTime, 1.5); t.squish = 0.26;
                    dropOrbsFromBall(t, 4, 4);
                    if (b.isPlayer || t.isPlayer) addFloatingText(t.x, t.y - 26, '縮小!', '#7dd3fc', 16);
                } else {
                    t.sizeMod = 1.38; t.sizeModTimer = 4.2; t.slowTime = Math.max(t.slowTime, 2.0); t.squish = -0.22;
                    const ang = Math.atan2(t.y - b.y, t.x - b.x);
                    t.vx += Math.cos(ang) * 320; t.vy += Math.sin(ang) * 320;
                    if (b.isPlayer || t.isPlayer) addFloatingText(t.x, t.y - 26, '巨大化!', '#f0abfc', 16);
                }
            }
        }
        if (b.isPlayer) {
            isShrink ? sfx.shrink() : sfx.resize();
            shake = hitCount > 0 ? 7 : 3;
            haptic(25);
        }
    }
    return true;
}

function getAimAngle(b) {
    let best = b.angle, bestScore = Infinity;
    for (const t of balls) {
        if (!t.alive || t === b) continue;
        const d = dist(b.x, b.y, t.x, t.y);
        if (d > 480) continue;
        const ang = Math.atan2(t.y - b.y, t.x - b.x);
        let diff = Math.abs(ang - b.angle);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff < 0.45 && d < bestScore) { bestScore = d; best = ang; }
    }
    return best;
}

function castE(b) {
    if (!b.alive || b.eCd > 0) return false;
    const it = b.entity.e || DEFAULT_ITEMS[0];
    const cdVal = it.kind === 'buff' ? 7.5 : (it.kind === 'trap' ? 5.5 : 3.2);
    b.eCd = cdVal; b.eMaxCd = cdVal;
    if (b.isPlayer) matchSkills++;
    const baseAng = b.isPlayer ? getAimAngle(b) : b.angle;
    if (b.isPlayer) { sfx.item(); haptic(16); }

    if (it.kind === 'buff') {
        b.shieldTime = Math.max(b.shieldTime, 2.8);
        b.speedTime = Math.max(b.speedTime, 3.2);
        b.squish = -0.18;
        addParticles(b.x, b.y, it.color, 18, 190);
        if (b.isPlayer) addFloatingText(b.x, b.y - 32, '護盾加速!', '#7dd3fc', 16);
    } else if (it.kind === 'trap') {
        traps.push({
            x: b.x - Math.cos(baseAng) * 28,
            y: b.y - Math.sin(baseAng) * 28,
            r: 56, owner: b, icon: it.icon, color: it.color, life: 9.0, maxLife: 9.0
        });
    } else if (it.kind === 'triple') {
        b.squish = 0.14;
        [-0.22, 0, 0.22].forEach(off => {
            const a = baseAng + off;
            projectiles.push({
                x: b.x + Math.cos(a) * (b.r * b.sizeMod + 12),
                y: b.y + Math.sin(a) * (b.r * b.sizeMod + 12),
                vx: Math.cos(a) * 620, vy: Math.sin(a) * 620,
                r: 15, owner: b, icon: it.icon, color: it.color,
                kind: 'proj', life: 1.5, rot: 0, spin: 9, bounced: false, trail: [], hitIds: new Set()
            });
        });
    } else if (it.kind === 'boom') {
        b.squish = 0.14;
        projectiles.push({
            x: b.x + Math.cos(baseAng) * (b.r * b.sizeMod + 14),
            y: b.y + Math.sin(baseAng) * (b.r * b.sizeMod + 14),
            vx: Math.cos(baseAng) * 580, vy: Math.sin(baseAng) * 580,
            r: 18, owner: b, icon: it.icon, color: it.color,
            kind: 'boom', life: 1.75, returning: false, t: 0, rot: 0, spin: 16, trail: [], hitIds: new Set(), hitCooldown: new Map()
        });
    } else {
        b.squish = 0.14;
        projectiles.push({
            x: b.x + Math.cos(baseAng) * (b.r * b.sizeMod + 14),
            y: b.y + Math.sin(baseAng) * (b.r * b.sizeMod + 14),
            vx: Math.cos(baseAng) * 660, vy: Math.sin(baseAng) * 660,
            r: 18, owner: b, icon: it.icon, color: it.color,
            kind: 'proj', life: 1.6, rot: 0, spin: 8, bounced: false, trail: [], hitIds: new Set()
        });
    }
    return true;
}

function castDash(b) {
    if (!b.alive || b.dashCd > 0) return false;
    b.dashCd = 2.0;
    b.dashTime = 0.28;
    b.squish = 0.28;
    b.vx += Math.cos(b.angle) * 440;
    b.vy += Math.sin(b.angle) * 440;
    addParticles(b.x, b.y, '#6ee7b7', 10, 140);
    if (b.isPlayer) { matchSkills++; sfx.dash(); haptic(12); }
    return true;
}

function triggerPlayerQ() { if (gameState === 'PLAYING' && player) castQ(player); }
function triggerPlayerE() { if (gameState === 'PLAYING' && player) castE(player); }
function triggerPlayerDash() { if (gameState === 'PLAYING' && player) castDash(player); }

function startGame() {
    try {
        unlockAudio();
        clearAllInputs();
        currentMap = MAP_DICT.get(selectedMapId) || MAPS[0];
        currentDiff = DIFF_DICT.get(selectedDiffId) || DIFFICULTIES[3];

        flagCache.clear();
        balls = []; orbs = []; powerups = []; projectiles = []; traps = []; particles = []; effects = []; bondLinks = []; feedItems = []; floatingTexts = [];
        els.killFeed.innerHTML = '';
        elapsed = 0; kills = 0; combo = 0; comboTimer = 0; score = 0; shake = 0;
        matchMaxCombo = 0; matchOrbs = 0; matchSkills = 0; matchKings = 0;
        finalThreeAnnounced = false; finalTwoAnnounced = false;
        nextEventTimer = 22;
        shrinkMaxRadius = Math.hypot(currentMap.w, currentMap.h) * 0.56;
        shrinkRadius = shrinkMaxRadius;
        initAmbientParticles();

        const playerEnt = ENTITY_MAP.get(selectedEntityId) || ENTITIES[0];
        const pPos = randomValidPoint(currentMap, 44);
        player = createBall(playerEnt, pPos.x, pPos.y, 26, true);
        balls.push(player);

        // 決定必須同場出現的國家／州（吸引配對）
        const usedIds = new Set([playerEnt.id]);
        const forcedIds = [];
        if (settings.attract) {
            let pPartner = null, pMode = 'mutual';
            if (bondMode === 'auto') {
                const cl = getClassicPartner(playerEnt.id);
                if (cl && ENTITY_MAP.has(cl.partner)) { pPartner = cl.partner; pMode = cl.mode; }
            } else if (bondTargetId && bondTargetId !== playerEnt.id && ENTITY_MAP.has(bondTargetId)) {
                pPartner = bondTargetId; pMode = bondMode;
            }
            if (!pPartner) {
                const others = ENTITIES.filter(e => e.id !== playerEnt.id);
                if (others.length) pPartner = pick(others).id;
                pMode = 'mutual';
            }
            if (pPartner) { forcedIds.push(pPartner); bondLinks.push({ a: playerEnt.id, b: pPartner, mode: pMode }); }

            if (settings.customAttractA && settings.customAttractB && settings.customAttractA !== settings.customAttractB) {
                if (!usedIds.has(settings.customAttractA)) forcedIds.push(settings.customAttractA);
                if (!usedIds.has(settings.customAttractB)) forcedIds.push(settings.customAttractB);
                bondLinks.push({ a: settings.customAttractA, b: settings.customAttractB, mode: 'me_to_them' });
            }
        }

        const pool = ENTITIES.filter(e => !usedIds.has(e.id));
        const spawnList = [];
        for (const fid of forcedIds) {
            const fe = ENTITY_MAP.get(fid);
            if (fe && !usedIds.has(fe.id)) { spawnList.push(fe); usedIds.add(fe.id); }
        }
        while (spawnList.length < currentDiff.bots) {
            const avail = pool.filter(e => !usedIds.has(e.id));
            if (!avail.length) break;
            const pickEnt = pick(avail);
            spawnList.push(pickEnt); usedIds.add(pickEnt.id);
        }
        for (const be of spawnList) {
            let pos = randomValidPoint(currentMap, 40);
            for (let t = 0; t < 10; t++) {
                if (dist(pos.x, pos.y, player.x, player.y) > 220) break;
                pos = randomValidPoint(currentMap, 40);
            }
            balls.push(createBall(be, pos.x, pos.y, rand(20, 31), false));
        }

        for (let i = 0; i < currentDiff.orbs; i++) spawnRandomOrb();
        for (let i = 0; i < 3; i++) spawnPowerup();

        const qSk = Q_SKILLS[player.qType] || Q_SKILLS.teleport;
        document.getElementById('ctrlQIcon').textContent = qSk.icon;
        document.getElementById('ctrlQLabel').textContent = qSk.name.slice(0, 2);
        document.getElementById('ctrlEIcon').textContent = playerEnt.e.icon;
        document.getElementById('ctrlELabel').textContent = playerEnt.e.name.slice(0, 4);

        camX = player.x; camY = player.y; camZoom = 1;
        resizeCanvas();
        applyControlLayout();

        els.menu.classList.add('hidden');
        els.gameOver.classList.add('hidden');
        els.pauseModal.classList.add('hidden');
        els.hud.classList.remove('hidden');
        els.controls.classList.remove('hidden');
        gameState = 'PLAYING';
        lastFrameTime = performance.now();
        updateHUD();
        drawMinimap();
        showBanner(`${currentMap.name} · ${currentDiff.name} 開戰！`, 'bg-sky-400 text-slate-950');
        runHooks('onStart', getState());
    } catch (err) {
        console.error('startGame failed:', err);
        showBanner('開局發生異常，請重試', 'bg-rose-500 text-white');
    }
}

function togglePause() {
    if (gameState === 'PLAYING') {
        gameState = 'PAUSED';
        clearAllInputs();
        els.pauseModal.classList.remove('hidden');
    } else if (gameState === 'PAUSED') {
        els.pauseModal.classList.add('hidden');
        gameState = 'PLAYING';
        lastFrameTime = performance.now();
    }
}

function endGame(won) {
    if (gameState === 'GAMEOVER') return;
    gameState = 'GAMEOVER';
    clearAllInputs();
    if (won) {
        score += 300;
        stats.wins++;
        stats.curStreak++;
        if (stats.curStreak > stats.winStreak) stats.winStreak = stats.curStreak;
        if (player && !stats.countriesWon.includes(player.id)) stats.countriesWon.push(player.id);
        sfx.win();
    } else {
        stats.curStreak = 0;
    }
    stats.matches++;
    stats.kills += kills;
    stats.totalOrbs += matchOrbs;
    stats.totalSkills += matchSkills;
    stats.kingKills += matchKings;
    if (matchMaxCombo > stats.bestCombo) stats.bestCombo = matchMaxCombo;
    if (score > stats.best) stats.best = score;
    if (elapsed > stats.bestTime) stats.bestTime = Math.floor(elapsed);
    saveStats();
    checkAchievements(won && HARD_DIFF_IDS.has(currentDiff.id) ? 'chaos_win' : null);
    refreshStatsUI();

    const aliveCount = balls.filter(b => b.alive).length;
    const rank = won ? 1 : aliveCount + 1;
    const rankTitle = won ? '🏆 稱霸天下' : (score >= 800 ? '🔥 競技場猛將' : (kills >= 3 ? '⚔️ 連斬新星' : '🌱 再接再厲'));

    document.getElementById('goIcon').textContent = won ? '🏆' : '💥';
    document.getElementById('goTitle').textContent = won ? '恭喜稱霸競技場！' : '被吞噬了！';
    document.getElementById('goRankTitle').textContent = rankTitle;
    document.getElementById('goScore').textContent = score;
    document.getElementById('goKills').textContent = kills;
    document.getElementById('goTime').textContent = fmtTime(elapsed);
    document.getElementById('goDiff').textContent = currentDiff.name;
    document.getElementById('goCombo').textContent = matchMaxCombo;
    document.getElementById('goOrbs').textContent = matchOrbs;
    document.getElementById('goSkills').textContent = matchSkills;
    document.getElementById('goKings').textContent = matchKings;
    document.getElementById('goRank').textContent = `#${rank}`;
    document.getElementById('goBest').textContent = stats.best;
    els.controls.classList.add('hidden');
    els.gameOver.classList.remove('hidden');
}

function backToMenu() {
    clearAllInputs();
    exitEditLayout();
    gameState = 'MENU';
    els.hud.classList.add('hidden');
    els.controls.classList.add('hidden');
    els.pauseModal.classList.add('hidden');
    els.gameOver.classList.add('hidden');
    els.settingsModal.classList.add('hidden');
    els.menu.classList.remove('hidden');
    refreshStatsUI();
}

function getLeader() {
    let best = null, bestR = -1;
    for (const b of balls) {
        if (!b.alive) continue;
        const r = b.r * b.sizeMod;
        if (r > bestR) { bestR = r; best = b; }
    }
    return best;
}

function triggerWorldEvent() {
    const ev = pick(['meteor', 'airdrop', 'haste', 'cupid']);
    sfx.event();
    if (ev === 'meteor') {
        for (let i = 0; i < 18; i++) spawnOrb(undefined, undefined, 4, true);
        showBanner('🌠 金色流星雨降臨！', 'bg-yellow-300 text-slate-950');
    } else if (ev === 'airdrop') {
        for (let i = 0; i < 4; i++) spawnPowerup();
        showBanner('🎁 隨機道具空投！', 'bg-emerald-400 text-slate-950');
    } else if (ev === 'haste') {
        for (const b of balls) if (b.alive) b.speedTime = Math.max(b.speedTime, 4.5);
        showBanner('⚡ 全場狂飆加速！', 'bg-sky-300 text-slate-950');
    } else {
        for (const b of balls) if (b.alive) b.blush = 3.5;
        showBanner('💘 丘比特愛心波動！', 'bg-pink-300 text-slate-950');
    }
}

function updateTimers(dt) {
    if (bannerTimer > 0) {
        bannerTimer -= dt;
        if (bannerTimer <= 0) els.bannerToast.classList.add('hidden');
    }
    const comboWrap = document.getElementById('comboBarWrap');
    if (comboTimer > 0) {
        comboTimer -= dt;
        if (combo >= 2) {
            comboWrap.classList.remove('hidden');
            document.getElementById('comboBarLabel').textContent = `🔥 ${combo} 連殺`;
            document.getElementById('comboBarFill').style.width = `${clamp((comboTimer / 5.0) * 100, 0, 100)}%`;
        } else {
            comboWrap.classList.add('hidden');
        }
        if (comboTimer <= 0) { combo = 0; comboWrap.classList.add('hidden'); }
    } else if (comboWrap && !comboWrap.classList.contains('hidden')) {
        comboWrap.classList.add('hidden');
    }
    if (feedItems.length) {
        let changed = false;
        for (let i = feedItems.length - 1; i >= 0; i--) {
            feedItems[i].t -= dt;
            if (feedItems[i].t <= 0) { feedItems.splice(i, 1); changed = true; }
        }
        if (changed) els.killFeed.innerHTML = feedItems.map(f => `<div class="px-2 py-0.5 rounded bg-slate-950/65 text-slate-100">${f.text}</div>`).join('');
    }
}

function updateGame(dt) {
    elapsed += dt;
    updateTimers(dt);

    if (settings.shrinkZone) shrinkRadius = Math.max(240, shrinkRadius - dt * 15);
    if (settings.events) {
        nextEventTimer -= dt;
        if (nextEventTimer <= 0) { nextEventTimer = rand(22, 34); triggerWorldEvent(); }
    }

    if (orbs.length < currentDiff.orbs * 0.72 && Math.random() < 1 - Math.pow(0.65, dt * 60)) spawnRandomOrb();
    if (Math.random() < dt * 0.16) spawnPowerup();

    if (player && player.alive) {
        if ((inputState.holdQ || settings.autoQ) && player.qCd <= 0) castQ(player);
        if ((inputState.holdE || settings.autoE) && player.eCd <= 0) castE(player);
        if ((inputState.holdDash || settings.autoDash) && player.dashCd <= 0) castDash(player);
    }

    const byId = new Map();
    for (const b of balls) if (b.alive) byId.set(b.id, b);

    // 國家吸引牽引
    if (settings.attract && bondLinks.length) {
        for (const lk of bondLinks) {
            const ba = byId.get(lk.a), bb = byId.get(lk.b);
            if (!ba || !bb) continue;
            const d = dist(ba.x, ba.y, bb.x, bb.y);
            if (d > 520 || d < 20) continue;
            const nx = (bb.x - ba.x) / d, ny = (bb.y - ba.y) / d;
            const pull = 210 * (1 - d / 560);
            if (lk.mode === 'mutual' || lk.mode === 'me_to_them') {
                ba.vx += nx * pull * dt; ba.vy += ny * pull * dt; ba.blush = Math.max(ba.blush, 0.4);
            }
            if (lk.mode === 'mutual' || lk.mode === 'them_to_me') {
                bb.vx -= nx * pull * dt; bb.vy -= ny * pull * dt; bb.blush = Math.max(bb.blush, 0.4);
            }
            if (Math.random() < dt * 2.2) {
                particles.push({ x: (ba.x + bb.x) / 2 + rand(-18, 18), y: (ba.y + bb.y) / 2 + rand(-18, 18), vx: rand(-20, 20), vy: -45, r: 8, heart: true, color: '#f472b6', life: 0.9, maxLife: 0.9 });
            }
            const ra = ba.r * ba.sizeMod, rb = bb.r * bb.sizeMod;
            if (lk.mode === 'mutual' && d < ra + rb + 4 && Math.max(ra, rb) / Math.min(ra, rb) < 1.18) {
                ba.vx -= nx * 160; ba.vy -= ny * 160; bb.vx += nx * 160; bb.vy += ny * 160;
                addParticles((ba.x + bb.x) / 2, (ba.y + bb.y) / 2, '#f472b6', 6, 120);
                if (ba.isPlayer || bb.isPlayer) sfx.heart();
            }
        }
    }

    const leader = getLeader();
    const obsList = getMapWorldObs(currentMap);

    // 更新所有國家球
    for (const b of balls) {
        if (!b.alive) continue;
        b.qCd = Math.max(0, b.qCd - dt);
        b.eCd = Math.max(0, b.eCd - dt);
        b.dashCd = Math.max(0, b.dashCd - dt);
        b.dashTime = Math.max(0, b.dashTime - dt);
        b.shieldTime = Math.max(0, b.shieldTime - dt);
        b.speedTime = Math.max(0, b.speedTime - dt);
        b.slowTime = Math.max(0, b.slowTime - dt);
        b.magnetTime = Math.max(0, b.magnetTime - dt);
        b.blush = Math.max(0, b.blush - dt);
        if (b.sizeModTimer > 0) {
            b.sizeModTimer -= dt;
            if (b.sizeModTimer <= 0) b.sizeMod = 1;
        }
        b.visualSizeMod += (b.sizeMod - b.visualSizeMod) * Math.min(1, dt * 10);
        b.squish *= Math.pow(0.02, dt);
        b.r += (b.targetR - b.r) * Math.min(1, dt * 8);

        let dirX = 0, dirY = 0;
        b.angry = false; b.scared = false;

        if (b.isPlayer) {
            let kx = 0, ky = 0;
            if (inputState.keys.has('KeyW') || inputState.keys.has('ArrowUp')) ky -= 1;
            if (inputState.keys.has('KeyS') || inputState.keys.has('ArrowDown')) ky += 1;
            if (inputState.keys.has('KeyA') || inputState.keys.has('ArrowLeft')) kx -= 1;
            if (inputState.keys.has('KeyD') || inputState.keys.has('ArrowRight')) kx += 1;
            if (kx !== 0 || ky !== 0) {
                const l = Math.hypot(kx, ky); dirX = kx / l; dirY = ky / l;
                inputState.mouseMoved = false;
            } else if (settings.moveMode === 'dpad' && (inputState.dpadX !== 0 || inputState.dpadY !== 0)) {
                dirX = inputState.dpadX; dirY = inputState.dpadY;
            } else runHooks('onRender', ctx, getState());

    if (settings.moveMode === 'joystick' && inputState.joyActive) {
                dirX = inputState.joyX; dirY = inputState.joyY;
            } else if (settings.moveMode === 'follow' && inputState.followActive) {
                const wx = (inputState.followX - viewW / 2) / camZoom + camX;
                const wy = (inputState.followY - viewH / 2) / camZoom + camY;
                const d = dist(b.x, b.y, wx, wy);
                if (d > 14) { dirX = (wx - b.x) / d; dirY = (wy - b.y) / d; }
            } else if (inputState.mouseMoved) {
                const wx = (inputState.mouseX - viewW / 2) / camZoom + camX;
                const wy = (inputState.mouseY - viewH / 2) / camZoom + camY;
                const d = dist(b.x, b.y, wx, wy);
                if (d > 14) { dirX = (wx - b.x) / d; dirY = (wy - b.y) / d; }
            }
        } else {
            let nearestThreat = null, minThreatD = 320;
            let nearestPrey = null, minPreyD = 360;
            const myR = b.r * b.sizeMod;
            for (const o of balls) {
                if (!o.alive || o === b) continue;
                const d = dist(b.x, b.y, o.x, o.y);
                const oR = o.r * o.sizeMod;
                if (oR > myR * 1.12 && d < minThreatD) { minThreatD = d; nearestThreat = o; }
                else if (myR > oR * 1.12 && d < minPreyD) { minPreyD = d; nearestPrey = o; }
            }
            if (nearestThreat) {
                b.scared = true;
                dirX = (b.x - nearestThreat.x) / (minThreatD || 1);
                dirY = (b.y - nearestThreat.y) / (minThreatD || 1);
                if (settings.aiSkills && b.dashCd <= 0 && minThreatD < 160 && Math.random() < dt * currentDiff.skillRate * 2) castDash(b);
                if (settings.aiSkills && b.qCd <= 0 && minThreatD < 210 && Math.random() < dt * currentDiff.skillRate) castQ(b);
            } else if (nearestPrey) {
                b.angry = true;
                dirX = (nearestPrey.x - b.x) / (minPreyD || 1);
                dirY = (nearestPrey.y - b.y) / (minPreyD || 1);
                if (settings.aiSkills && b.eCd <= 0 && minPreyD < 270 && Math.random() < dt * currentDiff.skillRate * 1.4) castE(b);
            } else {
                let bestTarget = null, bestVal = Infinity;
                for (const p of powerups) {
                    const d = dist(b.x, b.y, p.x, p.y);
                    if (d < 340 && d * 0.55 < bestVal) { bestVal = d * 0.55; bestTarget = p; }
                }
                for (const ob of orbs) {
                    const d = dist(b.x, b.y, ob.x, ob.y);
                    const scoreD = ob.isStar ? d * 0.65 : d;
                    if (d < 300 && scoreD < bestVal) { bestVal = scoreD; bestTarget = ob; }
                }
                if (bestTarget) {
                    const nd = dist(b.x, b.y, bestTarget.x, bestTarget.y) || 1;
                    dirX = (bestTarget.x - b.x) / nd;
                    dirY = (bestTarget.y - b.y) / nd;
                } else {
                    b.aiTimer -= dt;
                    if (b.aiTimer <= 0) { b.aiTimer = rand(0.9, 2.2); b.aiAngle = rand(0, Math.PI * 2); }
                    dirX = Math.cos(b.aiAngle); dirY = Math.sin(b.aiAngle);
                }
            }
            for (const o of obsList) {
                const od = dist(b.x, b.y, o.x, o.y);
                const safeR = o.r + myR + 46;
                if (od < safeR && od > 1) {
                    const rx = (b.x - o.x) / od, ry = (b.y - o.y) / od;
                    const push = (safeR - od) / 46;
                    dirX += (rx - ry * 0.6) * push * 1.4;
                    dirY += (ry + rx * 0.6) * push * 1.4;
                }
            }
            if (settings.shrinkZone) {
                const cd = dist(b.x, b.y, currentMap.w / 2, currentMap.h / 2);
                if (cd > shrinkRadius - 70) {
                    dirX += (currentMap.w / 2 - b.x) / (cd || 1) * 1.8;
                    dirY += (currentMap.h / 2 - b.y) / (cd || 1) * 1.8;
                }
            }
            const dl = Math.hypot(dirX, dirY);
            if (dl > 0.01) { dirX /= dl; dirY /= dl; }
        }

        const effR = Math.max(12, b.r * b.sizeMod);
        let speed = 265 * (28 / Math.max(22, Math.sqrt(effR * 18)));
        if (!b.isPlayer) speed *= currentDiff.aiSpd;
        if (b.dashTime > 0) speed *= 1.9;
        if (b.speedTime > 0) speed *= 1.45;
        if (b.slowTime > 0) speed *= 0.56;

        const damp = Math.pow(0.06, dt);
        if (dirX !== 0 || dirY !== 0) {
            b.vx += (dirX * speed - b.vx) * Math.min(1, dt * 11);
            b.vy += (dirY * speed - b.vy) * Math.min(1, dt * 11);
            b.angle = Math.atan2(dirY, dirX);
        } else {
            b.vx *= damp; b.vy *= damp;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        resolveBallCollisions(b);

        if (b.dashTime > 0 || b.speedTime > 0) {
            b.trail.push({ x: b.x, y: b.y, r: effR, life: 0.22 });
            if (b.trail.length > 6) b.trail.shift();
        }
        for (let i = b.trail.length - 1; i >= 0; i--) { b.trail[i].life -= dt; if (b.trail[i].life <= 0) b.trail.splice(i, 1); }

        if (settings.shrinkZone) {
            const dc = dist(b.x, b.y, currentMap.w / 2, currentMap.h / 2);
            if (dc > shrinkRadius) {
                b.targetR = Math.max(12, b.targetR - dt * 5.2);
                if (b.targetR <= 13 && b.shieldTime <= 0) {
                    b.alive = false;
                    pushFeed(`${b.entity.name} 倒於毒圈`);
                    if (b.isPlayer) { endGame(false); return; }
                }
            }
        }
    }

    // 能量球更新 & 磁鐵 & 吞噬
    const orbDamp = Math.pow(0.08, dt);
    for (let i = orbs.length - 1; i >= 0; i--) {
        const ob = orbs[i];
        if (ob.vx !== 0 || ob.vy !== 0) {
            ob.x += ob.vx * dt; ob.y += ob.vy * dt;
            ob.vx *= orbDamp; ob.vy *= orbDamp;
            if (ob.vx * ob.vx + ob.vy * ob.vy < 9) { ob.vx = 0; ob.vy = 0; }
            keepOrbInside(ob);
        }
        let eaten = false;
        for (const b of balls) {
            if (!b.alive) continue;
            const d = dist(b.x, b.y, ob.x, ob.y);
            if (b.magnetTime > 0 && d < 220) {
                ob.x += (b.x - ob.x) / (d || 1) * 340 * dt;
                ob.y += (b.y - ob.y) / (d || 1) * 340 * dt;
            }
            if (d < b.r * b.sizeMod + ob.r) {
                b.targetR = Math.min(MAX_BALL_R, Math.hypot(b.targetR, Math.sqrt(ob.value * 24)));
                b.score += ob.isStar ? 25 : 5;
                if (b.isPlayer) {
                    matchOrbs++;
                    const pts = ob.isStar ? 25 : 5;
                    score += pts;
                    ob.isStar ? sfx.star() : sfx.eat();
                    if (ob.isStar) addFloatingText(ob.x, ob.y - 10, '+25 ⭐', '#fde047', 16);
                }
                addParticles(ob.x, ob.y, ob.color, ob.isStar ? 8 : 3, 90);
                eaten = true; break;
            }
        }
        if (eaten) orbs.splice(i, 1);
    }

    // 隨機道具泡泡
    for (let i = powerups.length - 1; i >= 0; i--) {
        const p = powerups[i];
        p.life -= dt;
        if (p.life <= 0) { powerups.splice(i, 1); continue; }
        for (const b of balls) {
            if (!b.alive) continue;
            if (dist(b.x, b.y, p.x, p.y) < b.r * b.sizeMod + p.r) {
                if (p.type === 'shield') b.shieldTime = Math.max(b.shieldTime, 4.5);
                else if (p.type === 'speed') b.speedTime = Math.max(b.speedTime, 5.0);
                else if (p.type === 'magnet') b.magnetTime = Math.max(b.magnetTime, 7.0);
                else if (p.type === 'grow') b.targetR = Math.min(MAX_BALL_R, b.targetR + 8);
                else if (p.type === 'cd') { b.qCd = 0; b.eCd = 0; b.dashCd = 0; }
                addParticles(p.x, p.y, p.color, 12, 160);
                if (b.isPlayer) {
                    sfx.powerup();
                    showBanner(`獲得「${p.name}」！`, 'bg-purple-400 text-slate-950');
                    addFloatingText(p.x, p.y - 14, `${p.icon} ${p.name}`, p.color, 17);
                    score += 20;
                }
                powerups.splice(i, 1); break;
            }
        }
    }

    // 投射物 / 迴力鏢
    for (let i = projectiles.length - 1; i >= 0; i--) {
        const pr = projectiles[i];
        pr.life -= dt;
        pr.rot = (pr.rot || 0) + (pr.spin || 8) * dt;
        if (pr.trail) {
            pr.trail.push({ x: pr.x, y: pr.y, life: 0.16 });
            if (pr.trail.length > 5) pr.trail.shift();
            for (let k = pr.trail.length - 1; k >= 0; k--) { pr.trail[k].life -= dt; if (pr.trail[k].life <= 0) pr.trail.splice(k, 1); }
        }
        if (pr.kind === 'boom') {
            pr.t += dt;
            if (!pr.owner || !pr.owner.alive) { projectiles.splice(i, 1); continue; }
            if (pr.t > 0.45) pr.returning = true;
            if (pr.returning) {
                const dx = pr.owner.x - pr.x, dy = pr.owner.y - pr.y;
                const d = Math.hypot(dx, dy) || 1;
                pr.vx = (dx / d) * 680; pr.vy = (dy / d) * 680;
                if (d < pr.owner.r * pr.owner.sizeMod + 14) { projectiles.splice(i, 1); continue; }
            }
        }
        pr.x += pr.vx * dt; pr.y += pr.vy * dt;
        if (pr.life <= 0) { projectiles.splice(i, 1); continue; }

        let shattered = false;
        for (const o of obsList) {
            const dx = pr.x - o.x, dy = pr.y - o.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d < o.r + pr.r * 0.7) {
                if (pr.kind === 'boom') {
                    pr.returning = true;
                } else if (!pr.bounced) {
                    const nx = dx / d, ny = dy / d;
                    const dot = pr.vx * nx + pr.vy * ny;
                    pr.vx -= 2 * dot * nx; pr.vy -= 2 * dot * ny;
                    pr.x = o.x + nx * (o.r + pr.r); pr.y = o.y + ny * (o.r + pr.r);
                    pr.bounced = true;
                    addParticles(pr.x, pr.y, pr.color, 5, 110);
                } else {
                    addParticles(pr.x, pr.y, pr.color, 8, 130);
                    shattered = true;
                }
                break;
            }
        }
        if (shattered) { projectiles.splice(i, 1); continue; }

        let remove = false;
        for (const t of balls) {
            if (!t.alive || t === pr.owner) continue;
            if (dist(pr.x, pr.y, t.x, t.y) < t.r * t.sizeMod + pr.r) {
                if (pr.kind === 'boom') {
                    const last = pr.hitCooldown.get(t) || -10;
                    if (elapsed - last < 0.45) continue;
                    pr.hitCooldown.set(t, elapsed);
                } else {
                    if (pr.hitIds.has(t)) continue;
                    pr.hitIds.add(t); remove = true;
                }
                if (t.shieldTime <= 0) {
                    const a = Math.atan2(pr.vy, pr.vx);
                    t.vx += Math.cos(a) * 420; t.vy += Math.sin(a) * 420;
                    t.slowTime = Math.max(t.slowTime, 1.3);
                    t.squish = 0.24;
                    dropOrbsFromBall(t, 4, 5);
                    addParticles(t.x, t.y, pr.color, 10, 180);
                    if (pr.owner && pr.owner.isPlayer) { sfx.hit(); score += 15; addFloatingText(t.x, t.y - 24, '+15!', '#fbbf24', 15); }
                }
                if (remove) break;
            }
        }
        if (remove) projectiles.splice(i, 1);
    }

    // 陷阱
    for (let i = traps.length - 1; i >= 0; i--) {
        const tr = traps[i];
        tr.life -= dt;
        if (tr.life <= 0) { traps.splice(i, 1); continue; }
        for (const t of balls) {
            if (!t.alive || t === tr.owner || t.shieldTime > 0) continue;
            if (dist(tr.x, tr.y, t.x, t.y) < tr.r + t.r * t.sizeMod * 0.5) {
                t.slowTime = Math.max(t.slowTime, 0.4);
            }
        }
    }

    // 國家球互相吞噬
    for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        if (!a.alive) continue;
        for (let j = i + 1; j < balls.length; j++) {
            const b = balls[j];
            if (!b.alive) continue;
            const d = dist(a.x, a.y, b.x, b.y);
            const ra = a.r * a.sizeMod, rb = b.r * b.sizeMod;
            if (d < Math.max(ra, rb) * 0.9 + Math.min(ra, rb) * 0.35) {
                let win = null, lose = null;
                if (ra > rb * 1.12 && b.shieldTime <= 0) { win = a; lose = b; }
                else if (rb > ra * 1.12 && a.shieldTime <= 0) { win = b; lose = a; }
                if (win && lose) {
                    lose.alive = false;
                    win.targetR = Math.min(MAX_BALL_R, Math.hypot(win.targetR, lose.r * 0.52));
                    win.squish = -0.22;
                    win.speedTime = Math.max(win.speedTime, 0.85);
                    const wasKing = (leader === lose);
                    const gain = wasKing ? 220 : 80;
                    win.score += gain;
                    addParticles(lose.x, lose.y, '#fde047', wasKing ? 24 : 16, wasKing ? 280 : 220);
                    dropOrbsFromBall(lose, wasKing ? 7 : 5, wasKing ? 16 : 6);
                    pushFeed(`${win.entity.name} 吞噬 ${lose.entity.name}${wasKing ? ' 👑' : ''}`);
                    if (win.isPlayer) {
                        kills++; combo++; comboTimer = 5.0; score += gain;
                        if (combo > matchMaxCombo) matchMaxCombo = combo;
                        if (wasKing) matchKings++;
                        sfx.kill(); shake = wasKing ? 12 : 9; haptic(35);
                        addFloatingText(lose.x, lose.y - 16, wasKing ? '👑 +220!' : `+${gain}!`, wasKing ? '#fde047' : '#fb7185', wasKing ? 22 : 18);
                        if (wasKing) showBanner('👑 擊敗王者！懸賞 +220！', 'bg-yellow-300 text-slate-950');
                        else if (combo >= 2) showBanner(`🔥 ${combo} 連殺！`, 'bg-rose-400 text-white');
                    }
                    if (lose.isPlayer) { endGame(false); return; }
                }
            }
        }
    }

    // 粒子、特效、浮動文字、環境粒子更新
    const ptDamp = Math.pow(0.94, dt * 60), ftDamp = Math.pow(0.92, dt * 60);
    for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt;
        pt.vx *= ptDamp; pt.vy *= ptDamp;
        pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = effects.length - 1; i >= 0; i--) {
        effects[i].life -= dt;
        if (effects[i].life <= 0) effects.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y += ft.vy * dt; ft.vy *= ftDamp;
        ft.life -= dt;
        if (ft.life <= 0) floatingTexts.splice(i, 1);
    }
    for (const ap of ambientParticles) {
        ap.x += (ap.vx + Math.sin(elapsed * 1.4 + ap.phase) * 14) * dt;
        ap.y += ap.vy * dt;
        if (ap.x < 0) ap.x += currentMap.w; if (ap.x > currentMap.w) ap.x -= currentMap.w;
        if (ap.y < 0) ap.y += currentMap.h; if (ap.y > currentMap.h) ap.y -= currentMap.h;
    }

    // 勝利判斷與決戰播報
    const aliveBalls = balls.filter(b => b.alive);
    if (aliveBalls.length === 1 && player && player.alive) {
        endGame(true); return;
    }
    if (player && player.alive) {
        if (!finalTwoAnnounced && aliveBalls.length === 2) {
            finalTwoAnnounced = true; finalThreeAnnounced = true;
            sfx.showdown(); showBanner('⚔️ 最終 1v1 決戰！', 'bg-rose-500 text-white');
        } else if (!finalThreeAnnounced && aliveBalls.length === 3) {
            finalThreeAnnounced = true;
            sfx.showdown(); showBanner('🔥 決戰前三強！', 'bg-orange-400 text-slate-950');
        }
    }

    // 鏡頭平滑跟隨與縮放
    if (player && player.alive) {
        camX += (player.x - camX) * Math.min(1, dt * 8);
        camY += (player.y - camY) * Math.min(1, dt * 8);
        const targetZoom = clamp(1.06 - (player.r * player.sizeMod - 24) * 0.005, 0.56, 1.05);
        camZoom += (targetZoom - camZoom) * Math.min(1, dt * 3);
    }
    shake = Math.max(0, shake - dt * 24);

    hudAccum += dt;
    if (hudAccum >= 0.08) { hudAccum = 0; updateHUD(); }
    minimapAccum += dt;
    if (minimapAccum >= 0.14) { minimapAccum = 0; drawMinimap(); }
    runHooks('onUpdate', dt, getState());
}

function updateHUD() {
    if (!player) return;
    document.getElementById('hudScore').textContent = score;
    document.getElementById('hudAlive').textContent = balls.filter(b => b.alive).length;
    document.getElementById('hudTime').textContent = fmtTime(elapsed);

    const top = balls.filter(b => b.alive).sort((a, b) => (b.r * b.sizeMod) - (a.r * a.sizeMod)).slice(0, 3);
    document.getElementById('hudLeaderboard').innerHTML = top.map((b, i) => {
        const icon = i === 0 ? '👑' : `${i + 1}.`;
        const cls = b.isPlayer ? 'text-sky-300 font-black' : 'text-slate-200';
        return `<div class="flex justify-between gap-2 ${cls}"><span class="truncate">${icon} ${b.entity.name}</span><span class="shrink-0">${Math.round(b.r * b.sizeMod)}</span></div>`;
    }).join('');

    const buffs = [];
    if (player.shieldTime > 0) buffs.push(`<span class="px-1.5 py-0.5 rounded bg-sky-500/80 text-white text-[10px] font-bold">🛡️ ${player.shieldTime.toFixed(1)}s</span>`);
    if (player.speedTime > 0) buffs.push(`<span class="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-bold">⚡ ${player.speedTime.toFixed(1)}s</span>`);
    if (player.magnetTime > 0) buffs.push(`<span class="px-1.5 py-0.5 rounded bg-purple-500/80 text-white text-[10px] font-bold">🧲 ${player.magnetTime.toFixed(1)}s</span>`);
    if (player.slowTime > 0) buffs.push(`<span class="px-1.5 py-0.5 rounded bg-rose-600/80 text-white text-[10px] font-bold">🐌 ${player.slowTime.toFixed(1)}s</span>`);
    if (player.sizeMod !== 1 && player.sizeModTimer > 0) buffs.push(`<span class="px-1.5 py-0.5 rounded bg-fuchsia-500/80 text-white text-[10px] font-bold">${player.sizeMod < 1 ? '🔬 縮小' : '🔺 變大'} ${player.sizeModTimer.toFixed(1)}s</span>`);
    document.getElementById('hudBuffs').innerHTML = buffs.join('');

    const setCd = (elId, val, maxVal) => {
        const el = document.getElementById(elId);
        if (val > 0.05) {
            const pct = clamp(val / (maxVal || 1), 0, 1);
            el.textContent = val.toFixed(1);
            el.style.background = `conic-gradient(rgba(2,6,23,0.78) ${pct * 360}deg, rgba(2,6,23,0.16) 0deg)`;
            el.classList.remove('hidden');
        } else {
            el.classList.add('hidden');
        }
    };
    setCd('ctrlQCd', player.qCd, player.qMaxCd || 5.5);
    setCd('ctrlECd', player.eCd, player.eMaxCd || 3.2);
    setCd('ctrlDashCd', player.dashCd, 2.0);
}

/* =========================================================
   12. 繪圖系統（經典純白色雙眼、主題地景、動態粒子、小地圖）
========================================================= */
function drawCountryball(b, isLeader) {
    const r = Math.max(10, b.r * b.visualSizeMod);

    for (const tr of b.trail) {
        ctx.save();
        ctx.globalAlpha = tr.life * 1.4;
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r * 0.9, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }

    if (isLeader) {
        const pulse = 1 + Math.sin(elapsed * 4.5) * 0.08;
        ctx.save();
        ctx.strokeStyle = 'rgba(250,204,21,0.55)';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(b.x, b.y, (r + 11) * pulse, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    }

    if (settings.threatRing && player && player.alive && !b.isPlayer) {
        const pr = player.r * player.sizeMod;
        if (r > pr * 1.12) {
            ctx.strokeStyle = 'rgba(239,68,68,0.68)'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(b.x, b.y, r + 4, 0, Math.PI * 2); ctx.stroke();
        } else if (pr > r * 1.12) {
            ctx.strokeStyle = 'rgba(74,222,128,0.62)'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(b.x, b.y, r + 3, 0, Math.PI * 2); ctx.stroke();
        }
    }

    if (b.isPlayer) {
        if (settings.aimLine) {
            ctx.save();
            ctx.strokeStyle = 'rgba(255,255,255,0.42)';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(b.x + Math.cos(b.angle) * (r + 12), b.y + Math.sin(b.angle) * (r + 12));
            ctx.lineTo(b.x + Math.cos(b.angle) * (r + 36), b.y + Math.sin(b.angle) * (r + 36));
            ctx.stroke();
            ctx.restore();
        }
        if (b.qType === 'teleport' && b.qCd <= 0) {
            const tx = clamp(b.x + Math.cos(b.angle) * 260, 40, currentMap.w - 40);
            const ty = clamp(b.y + Math.sin(b.angle) * 260, 40, currentMap.h - 40);
            ctx.save();
            ctx.setLineDash([6, 6]);
            ctx.strokeStyle = 'rgba(129,140,248,0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(tx, ty); ctx.stroke();
            ctx.beginPath(); ctx.arc(tx, ty, r * 0.65, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
        } else if ((b.qType === 'shrink' || b.qType === 'resize') && b.qCd <= 0) {
            ctx.save();
            ctx.strokeStyle = b.qType === 'shrink' ? 'rgba(56,189,248,0.16)' : 'rgba(232,121,249,0.16)';
            ctx.lineWidth = 2;
            ctx.setLineDash([10, 10]);
            ctx.beginPath(); ctx.arc(b.x, b.y, 290, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
        }
    }

    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(b.x, b.y + r * 0.85, r * 0.82, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();

    const spd = Math.hypot(b.vx, b.vy);
    const stretch = Math.min(0.14, spd / 2400) + b.squish;
    const scaleX = 1 + stretch * 0.5;
    const scaleY = Math.max(0.75, 1 - stretch * 0.42);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(scaleX, scaleY);

    ctx.drawImage(getFlagBitmap(b.entity), -r, -r, r * 2, r * 2);

    ctx.drawImage(getBallShade(), -r, -r, r * 2, r * 2);

    ctx.strokeStyle = b.isPlayer ? '#ffffff' : '#0f172a';
    ctx.lineWidth = b.isPlayer ? 3.2 : 2.2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();

    if (b.blush > 0) {
        ctx.fillStyle = 'rgba(244,114,182,0.58)';
        ctx.beginPath(); ctx.ellipse(-r * 0.44, r * 0.14, r * 0.16, r * 0.09, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(r * 0.44, r * 0.14, r * 0.16, r * 0.09, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 經典波蘭球：完全純白色雙眼（無黑眼珠）
    const eyeOffX = Math.cos(b.angle) * r * 0.16;
    const eyeOffY = Math.sin(b.angle) * r * 0.1 - r * 0.12;
    const eyeSep = r * 0.27;
    const eyeRX = r * 0.175;
    const eyeRY = b.scared ? r * 0.23 : (b.angry ? r * 0.16 : r * 0.2);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(1.4, r * 0.055);
    [-1, 1].forEach(side => {
        const ex = eyeOffX + side * eyeSep;
        const ey = eyeOffY;
        ctx.beginPath();
        ctx.ellipse(ex, ey, eyeRX, eyeRY, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (b.angry) {
            ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(1.6, r * 0.06);
            ctx.beginPath();
            ctx.moveTo(ex - eyeRX * 0.9, ey - eyeRY * (side < 0 ? 0.95 : 0.35));
            ctx.lineTo(ex + eyeRX * 0.9, ey - eyeRY * (side < 0 ? 0.35 : 0.95));
            ctx.stroke();
        }
    });

    if (b.scared) {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.ellipse(r * 0.56, -r * 0.24, r * 0.08, r * 0.14, 0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    if (b.shieldTime > 0) {
        ctx.strokeStyle = `rgba(56,189,248,${0.65 + Math.sin(elapsed * 10) * 0.22})`; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(b.x, b.y, r + 6, 0, Math.PI * 2); ctx.stroke();
    }
    if (b.slowTime > 0) {
        ctx.strokeStyle = 'rgba(244,63,94,0.65)'; ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.arc(b.x, b.y, r + 9, 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
    }
    if (b.magnetTime > 0) {
        ctx.strokeStyle = 'rgba(192,132,252,0.5)'; ctx.lineWidth = 1.6;
        for (const ob of orbs) {
            if (dist(b.x, b.y, ob.x, ob.y) < 175) {
                ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(ob.x, ob.y); ctx.stroke();
            }
        }
    }

    if (isLeader) {
        const bob = Math.sin(elapsed * 5) * 3;
        ctx.font = `${Math.max(14, r * 0.72)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.fillText('👑', b.x, b.y - r - 2 + bob);
    }
    if (b.blush > 0.2 && !isLeader) {
        ctx.font = `${Math.max(11, r * 0.42)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.fillText('💗', b.x + r * 0.55, b.y - r * 0.6 + Math.sin(elapsed * 6) * 2);
    }

    ctx.font = `900 ${Math.max(11, Math.min(18, r * 0.44))}px "Noto Sans TC", sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.strokeStyle = 'rgba(2,6,23,0.9)'; ctx.lineWidth = 3.5;
    ctx.strokeText(b.entity.name, b.x, b.y + r + 4);
    ctx.fillStyle = b.isPlayer ? '#fde047' : '#f8fafc';
    ctx.fillText(b.entity.name, b.x, b.y + r + 4);
}

function drawObstacle(o, theme) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.26)';
    ctx.beginPath(); ctx.arc(o.x + 5, o.y + 8, o.r, 0, Math.PI * 2); ctx.fill();

    ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
    if (theme === 'ice') {
        const g = ctx.createRadialGradient(o.x - o.r * 0.3, o.y - o.r * 0.3, 4, o.x, o.y, o.r);
        g.addColorStop(0, '#f0f9ff'); g.addColorStop(0.55, '#7dd3fc'); g.addColorStop(1, '#0284c7');
        ctx.fillStyle = g; ctx.fill();
        ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    } else if (theme === 'lava') {
        ctx.fillStyle = '#451a03'; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = '#ea580c'; ctx.stroke();
        const p = 0.42 + Math.sin(elapsed * 4 + o.x) * 0.08;
        ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * p, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * p * 0.5, 0, Math.PI * 2); ctx.fill();
    } else if (theme === 'sakura') {
        ctx.fillStyle = '#ec4899'; ctx.fill();
        for (let i = 0; i < 5; i++) {
            const a = i * Math.PI * 2 / 5 + 0.4;
            ctx.fillStyle = '#fbcfe8';
            ctx.beginPath(); ctx.arc(o.x + Math.cos(a) * o.r * 0.36, o.y + Math.sin(a) * o.r * 0.36, o.r * 0.38, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#fdf2f8'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 0.25, 0, Math.PI * 2); ctx.fill();
    } else if (theme === 'coral') {
        ctx.fillStyle = '#0e7490'; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = '#67e8f9'; ctx.stroke();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath(); ctx.arc(o.x - o.r * 0.26, o.y - o.r * 0.16, o.r * 0.26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(o.x + o.r * 0.28, o.y + o.r * 0.22, o.r * 0.2, 0, Math.PI * 2); ctx.fill();
    } else if (theme === 'cyber') {
        ctx.fillStyle = '#18181b'; ctx.fill();
        ctx.lineWidth = 3.5; ctx.strokeStyle = '#22d3ee'; ctx.stroke();
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(elapsed * 0.9);
        ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 3;
        ctx.strokeRect(-o.r * 0.46, -o.r * 0.46, o.r * 0.92, o.r * 0.92);
        ctx.restore();
    } else if (theme === 'space') {
        const g = ctx.createRadialGradient(o.x - o.r * 0.3, o.y - o.r * 0.3, 4, o.x, o.y, o.r);
        g.addColorStop(0, '#818cf8'); g.addColorStop(1, '#1e1b4b');
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(199,210,254,0.65)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(o.x, o.y, o.r * 1.15, o.r * 0.28, -0.35, 0, Math.PI * 2); ctx.stroke();
    } else if (theme === 'oasis') {
        ctx.fillStyle = '#15803d'; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = '#86efac'; ctx.stroke();
        ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 0.56, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#bae6fd'; ctx.beginPath(); ctx.arc(o.x - o.r * 0.14, o.y - o.r * 0.14, o.r * 0.18, 0, Math.PI * 2); ctx.fill();
    } else {
        ctx.fillStyle = '#475569'; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = '#94a3b8'; ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.arc(o.x - o.r * 0.1, o.y - o.r * 0.1, o.r * 0.52, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.arc(o.x - o.r * 0.16, o.y - o.r * 0.16, o.r * 0.24, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}

function renderScene() {
    const W = viewW, H = viewH;
    ctx.fillStyle = currentMap.bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    const shaking = shake > 0 && gameState === 'PLAYING'; // 暫停與結算時不晃動
    const sx = shaking ? rand(-shake, shake) : 0;
    const sy = shaking ? rand(-shake, shake) : 0;
    ctx.translate(W / 2 + sx, H / 2 + sy);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-camX, -camY);

    const vxPad = W / (2 * camZoom) + 140, vyPad = H / (2 * camZoom) + 140;
    const inView = (x, y, pad = 0) => Math.abs(x - camX) <= vxPad + pad && Math.abs(y - camY) <= vyPad + pad;

    const poly = getMapWorldPoly(currentMap);
    if (poly) {
        ctx.beginPath();
        poly.forEach(([px, py], i) => { if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
        ctx.closePath();
        if (currentMap.surf) {
            if (settings.highQuality) {
                ctx.strokeStyle = 'rgba(255,255,255,0.12)';
                ctx.lineWidth = 46 + Math.sin(elapsed * 2.1) * 8;
                ctx.lineJoin = 'round'; ctx.stroke();
            }
            ctx.strokeStyle = currentMap.surf; ctx.lineWidth = 26; ctx.lineJoin = 'round'; ctx.stroke();
        }
        ctx.fillStyle = currentMap.land; ctx.fill();
        if (settings.highQuality) {
            const lg = ctx.createRadialGradient(currentMap.w * 0.42, currentMap.h * 0.36, 120, currentMap.w * 0.5, currentMap.h * 0.5, currentMap.w * 0.6);
            lg.addColorStop(0, 'rgba(255,255,255,0.11)');
            lg.addColorStop(1, 'rgba(0,0,0,0.16)');
            ctx.fillStyle = lg; ctx.fill();
        }
        ctx.strokeStyle = currentMap.border; ctx.lineWidth = 6; ctx.stroke();
    } else {
        ctx.fillStyle = currentMap.land;
        ctx.fillRect(0, 0, currentMap.w, currentMap.h);
        if (settings.highQuality) {
            const lg = ctx.createRadialGradient(currentMap.w * 0.5, currentMap.h * 0.5, 100, currentMap.w * 0.5, currentMap.h * 0.5, currentMap.w * 0.72);
            lg.addColorStop(0, 'rgba(255,255,255,0.08)');
            lg.addColorStop(1, 'rgba(0,0,0,0.18)');
            ctx.fillStyle = lg; ctx.fillRect(0, 0, currentMap.w, currentMap.h);
        }
        ctx.strokeStyle = currentMap.border; ctx.lineWidth = 8;
        ctx.strokeRect(0, 0, currentMap.w, currentMap.h);
    }

    ctx.strokeStyle = 'rgba(255,255,255,0.055)'; ctx.lineWidth = 1;
    const g = 140;
    const x0 = Math.max(0, Math.floor((camX - W / camZoom) / g) * g);
    const x1 = Math.min(currentMap.w, camX + W / camZoom);
    const y0 = Math.max(0, Math.floor((camY - H / camZoom) / g) * g);
    const y1 = Math.min(currentMap.h, camY + H / camZoom);
    for (let x = x0; x <= x1; x += g) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
    for (let y = y0; y <= y1; y += g) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }

    for (const tr of traps) {
        if (!inView(tr.x, tr.y)) continue;
        const lifePct = clamp(tr.life / (tr.maxLife || 9), 0, 1);
        ctx.fillStyle = 'rgba(245,158,11,0.24)';
        ctx.strokeStyle = tr.color; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r * (0.94 + Math.sin(elapsed * 6) * 0.05), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lifePct); ctx.stroke();
        ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(tr.icon, tr.x, tr.y);
    }

    for (const o of getMapWorldObs(currentMap)) if (inView(o.x, o.y, o.r)) drawObstacle(o, currentMap.obsTheme);

    for (const ob of orbs) {
        if (!inView(ob.x, ob.y)) continue;
        if (ob.isStar) {
            ctx.fillStyle = 'rgba(253,224,71,0.25)';
            ctx.beginPath(); ctx.arc(ob.x, ob.y, ob.r * 2.0, 0, Math.PI * 2); ctx.fill();
            drawStar(ctx, ob.x, ob.y, 5, ob.r * 1.45, ob.r * 0.62, elapsed * 2.4 + (ob.phase || 0), '#fde047');
        } else {
            const pulse = 1 + Math.sin(elapsed * 4 + (ob.phase || 0)) * 0.1;
            ctx.fillStyle = ob.color;
            ctx.beginPath(); ctx.arc(ob.x, ob.y, ob.r * pulse, 0, Math.PI * 2); ctx.fill();
        }
    }

    for (const p of powerups) {
        if (!inView(p.x, p.y)) continue;
        const bob = Math.sin(elapsed * 4 + (p.phase || 0)) * 4;
        const pct = clamp(p.life / (p.maxLife || 22), 0, 1);
        ctx.fillStyle = 'rgba(15,23,42,0.62)';
        ctx.strokeStyle = p.color; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y + bob, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y + bob, p.r + 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct); ctx.stroke();
        ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(p.icon, p.x, p.y + bob + 1);
    }

    if (settings.attract && bondLinks.length) {
        const byId = new Map();
        for (const b of balls) if (b.alive) byId.set(b.id, b);
        for (const lk of bondLinks) {
            const ba = byId.get(lk.a), bb = byId.get(lk.b);
            if (!ba || !bb) continue;
            if (dist(ba.x, ba.y, bb.x, bb.y) > 520) continue;
            ctx.save();
            ctx.strokeStyle = 'rgba(244,114,182,0.75)';
            ctx.lineWidth = 3;
            ctx.setLineDash([8, 8]);
            ctx.lineDashOffset = -elapsed * 40;
            ctx.beginPath(); ctx.moveTo(ba.x, ba.y); ctx.lineTo(bb.x, bb.y); ctx.stroke();
            ctx.restore();
        }
    }

    const leader = getLeader();
    const sorted = balls.filter(b => b.alive && inView(b.x, b.y)).sort((a, b) => (a.r * a.visualSizeMod) - (b.r * b.visualSizeMod));
    for (const b of sorted) drawCountryball(b, b === leader);

    for (const pr of projectiles) {
        if (!inView(pr.x, pr.y)) continue;
        if (pr.trail) {
            for (const tr of pr.trail) {
                ctx.save(); ctx.globalAlpha = tr.life * 2.2;
                ctx.fillStyle = pr.color;
                ctx.beginPath(); ctx.arc(tr.x, tr.y, 7, 0, Math.PI * 2); ctx.fill();
                ctx.restore();
            }
        }
        ctx.save(); ctx.translate(pr.x, pr.y); ctx.rotate(pr.rot || 0);
        ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(pr.icon, 0, 0);
        ctx.restore();
    }

    for (const ef of effects) {
        const alpha = clamp(ef.life / ef.max, 0, 1);
        ctx.save(); ctx.globalAlpha = alpha;
        if (ef.type === 'ring') {
            ctx.strokeStyle = ef.color; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(ef.x, ef.y, ef.r * (1 - alpha * 0.65), 0, Math.PI * 2); ctx.stroke();
        } else if (ef.type === 'beam' || ef.type === 'tp') {
            ctx.strokeStyle = ef.color; ctx.lineWidth = ef.type === 'tp' ? 8 : 4;
            ctx.beginPath(); ctx.moveTo(ef.x1, ef.y1); ctx.lineTo(ef.x2, ef.y2); ctx.stroke();
        }
        ctx.restore();
    }

    for (const pt of particles) {
        if (!inView(pt.x, pt.y)) continue;
        ctx.save(); ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
        if (pt.heart) { ctx.font = '14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💗', pt.x, pt.y); }
        else { ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
    }

    for (const ft of floatingTexts) {
        ctx.save();
        ctx.globalAlpha = clamp(ft.life / ft.max, 0, 1);
        ctx.font = `900 ${ft.size}px "Noto Sans TC", sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.strokeStyle = 'rgba(2,6,23,0.9)'; ctx.lineWidth = 3.5;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
    }

    const ptStep = settings.highQuality ? 1 : 2;
    for (let i = 0; i < ambientParticles.length; i += ptStep) {
        const ap = ambientParticles[i];
        if (!inView(ap.x, ap.y)) continue;
        if (currentMap.particle === 'rain') {
            ctx.fillStyle = 'rgba(186,230,253,0.45)';
            ctx.fillRect(ap.x, ap.y, 1.5, 13);
        } else if (currentMap.particle === 'sakura') {
            ctx.save(); ctx.translate(ap.x, ap.y); ctx.rotate(elapsed * 1.6 + ap.phase);
            ctx.fillStyle = 'rgba(251,207,232,0.72)';
            ctx.beginPath(); ctx.ellipse(0, 0, ap.sz * 1.25, ap.sz * 0.6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        } else if (currentMap.particle === 'bubbles') {
            ctx.strokeStyle = 'rgba(186,230,253,0.52)'; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(ap.x, ap.y, ap.sz * 1.2, 0, Math.PI * 2); ctx.stroke();
        } else if (currentMap.particle === 'stars') {
            const tw = 0.35 + 0.55 * Math.abs(Math.sin(elapsed * 2 + ap.phase));
            ctx.fillStyle = `rgba(254,249,195,${tw})`;
            ctx.beginPath(); ctx.arc(ap.x, ap.y, ap.sz * 0.85, 0, Math.PI * 2); ctx.fill();
        } else {
            ctx.fillStyle = currentMap.particle === 'ember' ? 'rgba(251,146,60,0.72)' :
                (currentMap.particle === 'snow' ? 'rgba(255,255,255,0.72)' : 'rgba(254,240,138,0.45)');
            ctx.beginPath(); ctx.arc(ap.x, ap.y, ap.sz, 0, Math.PI * 2); ctx.fill();
        }
    }

    if (settings.shrinkZone) {
        ctx.save();
        ctx.strokeStyle = 'rgba(244,63,94,0.85)'; ctx.lineWidth = 10; ctx.setLineDash([18, 12]);
        ctx.beginPath(); ctx.arc(currentMap.w / 2, currentMap.h / 2, shrinkRadius, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    }

    ctx.restore();

    if (player && player.alive) {
        const offscreen = balls.filter(b => b.alive && !b.isPlayer && !inView(b.x, b.y))
            .map(b => ({ b, d: dist(player.x, player.y, b.x, b.y) }))
            .sort((a, b) => a.d - b.d).slice(0, 3);
        for (const it of offscreen) {
            const ang = Math.atan2(it.b.y - camY, it.b.x - camX);
            const ex = W / 2 + Math.cos(ang) * (Math.min(W, H) * 0.42);
            const ey = H / 2 + Math.sin(ang) * (Math.min(W, H) * 0.42);
            ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang);
            ctx.fillStyle = (it.b.r * it.b.sizeMod > player.r * player.sizeMod * 1.12) ? '#ef4444' : '#fde047';
            ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -6); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill();
            ctx.restore();
        }
    }

    if (settings.moveMode === 'joystick' && inputState.joyActive) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(inputState.joyStartX, inputState.joyStartY, 44, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(56,189,248,0.65)';
        ctx.beginPath(); ctx.arc(inputState.joyStartX + inputState.joyX * 26, inputState.joyStartY + inputState.joyY * 26, 20, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
}

function drawMinimap() {
    const mw = els.minimap.width, mh = els.minimap.height;
    mctx.fillStyle = '#020617'; mctx.fillRect(0, 0, mw, mh);
    const sx = mw / currentMap.w, sy = mh / currentMap.h;
    const poly = getMapWorldPoly(currentMap);
    if (poly) {
        mctx.beginPath();
        poly.forEach(([px, py], i) => { if (i === 0) mctx.moveTo(px * sx, py * sy); else mctx.lineTo(px * sx, py * sy); });
        mctx.closePath(); mctx.fillStyle = 'rgba(51,65,85,0.88)'; mctx.fill();
        mctx.strokeStyle = 'rgba(148,163,184,0.72)'; mctx.lineWidth = 1; mctx.stroke();
    } else {
        mctx.fillStyle = 'rgba(30,41,59,0.88)'; mctx.fillRect(2, 2, mw - 4, mh - 4);
    }
    if (settings.shrinkZone) {
        mctx.strokeStyle = '#f43f5e'; mctx.lineWidth = 1.2;
        mctx.beginPath(); mctx.arc(mw / 2, mh / 2, shrinkRadius * Math.min(sx, sy), 0, Math.PI * 2); mctx.stroke();
    }
    for (const p of powerups) {
        mctx.fillStyle = p.color;
        mctx.fillRect(p.x * sx - 1.2, p.y * sy - 1.2, 2.4, 2.4);
    }
    if (settings.attract) {
        const byId = new Map(); balls.forEach(b => { if (b.alive) byId.set(b.id, b); });
        mctx.strokeStyle = 'rgba(244,114,182,0.8)'; mctx.lineWidth = 1;
        for (const lk of bondLinks) {
            const ba = byId.get(lk.a), bb = byId.get(lk.b);
            if (ba && bb) { mctx.beginPath(); mctx.moveTo(ba.x * sx, ba.y * sy); mctx.lineTo(bb.x * sx, bb.y * sy); mctx.stroke(); }
        }
    }
    const leader = getLeader();
    for (const b of balls) {
        if (!b.alive) continue;
        if (b.isPlayer) {
            mctx.fillStyle = 'rgba(56,189,248,0.28)';
            mctx.beginPath(); mctx.moveTo(b.x * sx, b.y * sy);
            mctx.arc(b.x * sx, b.y * sy, 10, b.angle - 0.45, b.angle + 0.45);
            mctx.closePath(); mctx.fill();
            mctx.fillStyle = '#38bdf8';
            mctx.beginPath(); mctx.arc(b.x * sx, b.y * sy, 3.6, 0, Math.PI * 2); mctx.fill();
        } else if (b === leader) {
            mctx.fillStyle = '#facc15';
            mctx.beginPath(); mctx.arc(b.x * sx, b.y * sy, 3.3, 0, Math.PI * 2); mctx.fill();
        } else {
            mctx.fillStyle = '#f87171';
            mctx.beginPath(); mctx.arc(b.x * sx, b.y * sy, 2.0, 0, Math.PI * 2); mctx.fill();
        }
    }
}

/* =========================================================
   13. 設定視窗、自由拖曳模式與事件綁定
========================================================= */
let wasPlayingBeforeSettings = false;
function syncSettingsUI() {
    document.querySelectorAll('.set-move-btn').forEach(btn => {
        const on = btn.dataset.movemode === settings.moveMode;
        btn.className = `set-move-btn py-2 rounded-xl border font-bold cursor-pointer ${on ? 'bg-sky-500 text-slate-950 border-sky-300' : 'bg-slate-800 text-slate-200 border-white/10'}`;
    });
    document.querySelectorAll('.set-preset-btn').forEach(btn => {
        const on = btn.dataset.preset === settings.preset;
        btn.className = `set-preset-btn py-2 rounded-xl border font-bold cursor-pointer ${on ? 'bg-sky-500 text-slate-950 border-sky-300' : 'bg-slate-800 text-slate-200 border-white/10'}`;
    });
    document.getElementById('sliderScale').value = settings.scale;
    document.getElementById('valScale').textContent = `${settings.scale}%`;
    document.getElementById('sliderOpacity').value = settings.opacity;
    document.getElementById('valOpacity').textContent = `${settings.opacity}%`;
    document.getElementById('chkAutoQ').checked = !!settings.autoQ;
    document.getElementById('chkAutoE').checked = !!settings.autoE;
    document.getElementById('chkAutoDash').checked = !!settings.autoDash;
    document.getElementById('chkAiSkills').checked = !!settings.aiSkills;
    document.getElementById('chkShrinkZone').checked = !!settings.shrinkZone;
    document.getElementById('chkEvents').checked = !!settings.events;
    document.getElementById('chkAttract').checked = !!settings.attract;
    document.getElementById('chkSfx').checked = !!settings.sfx;
    document.getElementById('chkVibrate').checked = !!settings.vibrate;
    document.getElementById('chkAimLine').checked = !!settings.aimLine;
    document.getElementById('chkThreatRing').checked = !!settings.threatRing;
    document.getElementById('chkHighQuality').checked = !!settings.highQuality;
    document.getElementById('customAttractA').value = settings.customAttractA || '';
    document.getElementById('customAttractB').value = settings.customAttractB || '';
}

function openSettings() {
    wasPlayingBeforeSettings = (gameState === 'PLAYING');
    if (wasPlayingBeforeSettings) { gameState = 'PAUSED'; clearAllInputs(); }
    syncSettingsUI();
    els.settingsInGameBtns.classList.toggle('hidden', gameState === 'MENU');
    els.settingsModal.classList.remove('hidden');
}
function closeSettings() {
    els.settingsModal.classList.add('hidden');
    if (wasPlayingBeforeSettings && gameState === 'PAUSED' && els.pauseModal.classList.contains('hidden')) {
        gameState = 'PLAYING';
        lastFrameTime = performance.now();
    }
    wasPlayingBeforeSettings = false;
}
function enterEditLayout() {
    editingLayout = true;
    els.settingsModal.classList.add('hidden');
    // 主選單與暫停視窗的層級高於按鍵，編輯時須先隱藏，否則按鍵拖不到
    els.menu.classList.add('hidden');
    els.pauseModal.classList.add('hidden');
    els.controls.classList.remove('hidden');
    els.controls.classList.add('ctrl-editing');
    els.editBanner.classList.remove('hidden');
    applyControlLayout();
}
function exitEditLayout() {
    if (!editingLayout) return;
    editingLayout = false;
    els.controls.classList.remove('ctrl-editing');
    els.editBanner.classList.add('hidden');
    saveSettings();
    if (gameState === 'MENU') {
        els.controls.classList.add('hidden');
        els.menu.classList.remove('hidden');
    } else if (wasPlayingBeforeSettings) {
        wasPlayingBeforeSettings = false;
        gameState = 'PLAYING';
        lastFrameTime = performance.now();
    } else if (gameState === 'PAUSED') {
        els.pauseModal.classList.remove('hidden');
    }
}
function toggleMute() {
    settings.sfx = !settings.sfx;
    saveSettings();
    refreshStatsUI();
    if (settings.sfx) { unlockAudio(); sfx.eat(); }
}

function bindUI() {
    const searchEl = document.getElementById('searchInput');
    const clearBtn = document.getElementById('btnClearSearch');
    let searchTimer = 0;
    searchEl.addEventListener('input', () => {
        clearBtn.classList.toggle('hidden', !searchEl.value);
        clearTimeout(searchTimer);
        searchTimer = setTimeout(renderEntityGrid, 120); // 停止輸入後才重建清單
    });
    clearBtn.addEventListener('click', () => {
        searchEl.value = '';
        clearBtn.classList.add('hidden');
        renderEntityGrid();
        searchEl.focus();
    });
    document.getElementById('btnAch').addEventListener('click', () => {
        renderAchModal();
        document.getElementById('achModal').classList.remove('hidden');
        unlockAudio(); sfx.eat();
    });
    document.getElementById('btnCloseAch').addEventListener('click', () => {
        document.getElementById('achModal').classList.add('hidden');
    });
    document.getElementById('achModal').addEventListener('click', (e) => {
        if (e.target.id === 'achModal') document.getElementById('achModal').classList.add('hidden');
    });
    document.getElementById('btnRandEntity').addEventListener('click', () => {
        const e = pick(ENTITIES); selectedEntityId = e.id; selectedQOverride = null;
        activeCat = 'all'; searchEl.value = ''; clearBtn.classList.add('hidden');
        renderCatTabs(); renderEntityGrid(); updatePreviewCards(); unlockAudio(); sfx.eat();
    });
    document.getElementById('btnCycleQ').addEventListener('click', () => {
        const ent = ENTITY_MAP.get(selectedEntityId) || ENTITIES[0];
        const cur = selectedQOverride || ent.q;
        selectedQOverride = Q_ORDER[(Q_ORDER.indexOf(cur) + 1) % Q_ORDER.length];
        updatePreviewCards(); unlockAudio(); sfx.item();
    });
    document.getElementById('bondModeSelect').addEventListener('change', (e) => { bondMode = e.target.value; updatePreviewCards(); });
    document.getElementById('bondTargetSelect').addEventListener('change', (e) => {
        bondTargetId = e.target.value;
        if (bondTargetId && bondMode === 'auto') { bondMode = 'mutual'; document.getElementById('bondModeSelect').value = 'mutual'; }
        updatePreviewCards();
    });
    document.querySelectorAll('.mcat-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            activeMapCat = btn.dataset.mcat;
            document.querySelectorAll('.mcat-btn').forEach(b => {
                b.className = `mcat-btn px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${b.dataset.mcat === activeMapCat ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'}`;
            });
            renderMapGrid();
        });
    });
    document.getElementById('btnRandMap').addEventListener('click', () => {
        selectedMapId = pick(MAPS).id; activeMapCat = 'all';
        document.querySelectorAll('.mcat-btn').forEach(b => {
            b.className = `mcat-btn px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${b.dataset.mcat === 'all' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300'}`;
        });
        renderMapGrid(); unlockAudio(); sfx.eat();
    });
    document.getElementById('btnRandDiff').addEventListener('click', () => {
        selectedDiffId = pick(DIFFICULTIES).id; renderDiffGrid(); unlockAudio(); sfx.eat();
    });
    document.getElementById('btnStartGame').addEventListener('click', startGame);
    document.getElementById('btnPlayAgain').addEventListener('click', startGame);
    document.getElementById('btnGoMenu').addEventListener('click', backToMenu);
    document.getElementById('btnPause').addEventListener('click', togglePause);
    document.getElementById('btnResume').addEventListener('click', togglePause);
    document.getElementById('btnPauseRestart').addEventListener('click', startGame);
    document.getElementById('btnPauseMenu').addEventListener('click', backToMenu);
    document.getElementById('btnPauseSettings').addEventListener('click', openSettings);
    document.getElementById('btnSettingsHud').addEventListener('click', openSettings);
    document.getElementById('btnMenuSettings').addEventListener('click', openSettings);
    document.getElementById('btnCloseSettings').addEventListener('click', closeSettings);
    document.getElementById('btnSettingsRestart').addEventListener('click', () => { els.settingsModal.classList.add('hidden'); startGame(); });
    document.getElementById('btnSettingsMenu').addEventListener('click', backToMenu);
    document.getElementById('btnMute').addEventListener('click', toggleMute);
    document.getElementById('btnMenuMute').addEventListener('click', toggleMute);
    document.getElementById('btnStartEditLayout').addEventListener('click', enterEditLayout);
    document.getElementById('btnDoneEdit').addEventListener('click', exitEditLayout);
    document.getElementById('btnResetLayout').addEventListener('click', () => { settings.customPos = {}; saveSettings(); applyControlLayout(); });
    document.getElementById('btnResetPosBanner').addEventListener('click', () => { settings.customPos = {}; saveSettings(); applyControlLayout(); });

    document.querySelectorAll('.set-move-btn').forEach(btn => {
        btn.addEventListener('click', () => { settings.moveMode = btn.dataset.movemode; saveSettings(); syncSettingsUI(); applyControlLayout(); });
    });
    document.querySelectorAll('.set-preset-btn').forEach(btn => {
        btn.addEventListener('click', () => { settings.preset = btn.dataset.preset; settings.customPos = {}; saveSettings(); syncSettingsUI(); applyControlLayout(); });
    });
    document.getElementById('sliderScale').addEventListener('input', (e) => {
        settings.scale = Number(e.target.value); document.getElementById('valScale').textContent = `${settings.scale}%`;
        saveSettings(); applyControlLayout();
    });
    document.getElementById('sliderOpacity').addEventListener('input', (e) => {
        settings.opacity = Number(e.target.value); document.getElementById('valOpacity').textContent = `${settings.opacity}%`;
        saveSettings(); applyControlLayout();
    });
    [['chkAutoQ', 'autoQ'], ['chkAutoE', 'autoE'], ['chkAutoDash', 'autoDash'], ['chkAiSkills', 'aiSkills'],
     ['chkShrinkZone', 'shrinkZone'], ['chkEvents', 'events'], ['chkAttract', 'attract'],
     ['chkSfx', 'sfx'], ['chkVibrate', 'vibrate'], ['chkAimLine', 'aimLine'],
     ['chkThreatRing', 'threatRing'], ['chkHighQuality', 'highQuality']].forEach(([id, k]) => {
        document.getElementById(id).addEventListener('change', (e) => {
            settings[k] = e.target.checked; saveSettings();
            if (k === 'sfx') refreshStatsUI();
            if (k === 'highQuality') resizeCanvas();
            sceneDirty = true;
        });
    });
    document.getElementById('customAttractA').addEventListener('change', (e) => { settings.customAttractA = e.target.value; saveSettings(); });
    document.getElementById('customAttractB').addEventListener('change', (e) => { settings.customAttractB = e.target.value; saveSettings(); });
}

/* =========================================================
   14. 畫布自適應與主迴圈
========================================================= */
const MAX_STEP = 1 / 60;       // 單次邏輯更新的最長時間
let sceneDirty = true;         // 非對戰狀態下，畫面有變動才重畫
let loopErrors = 0;

function resizeCanvas(force = false) {
    viewW = Math.max(1, window.innerWidth);
    viewH = Math.max(1, window.innerHeight);
    viewDpr = settings.highQuality ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const pw = Math.round(viewW * viewDpr), ph = Math.round(viewH * viewDpr);
    // 尺寸沒變就不重新配置畫布；force 用於錯誤復原（重設尺寸可清除所有繪圖狀態）
    if (force === true || els.canvas.width !== pw || els.canvas.height !== ph) {
        els.canvas.width = pw;
        els.canvas.height = ph;
        els.canvas.style.width = `${viewW}px`;
        els.canvas.style.height = `${viewH}px`;
        ctx.setTransform(viewDpr, 0, 0, viewDpr, 0, 0);
        sceneDirty = true;
    }
    applyControlLayout();
}
window.addEventListener('resize', () => resizeCanvas());

function mainLoop(now) {
    rafId = requestAnimationFrame(mainLoop);
    const dt = clamp((now - lastFrameTime) / 1000, 0.001, 0.1);
    lastFrameTime = now;
    try {
        if (gameState === 'PLAYING') {
            // 掉幀時拆成多個小步，遊戲速度不變慢、碰撞也維持精確
            const steps = Math.max(1, Math.ceil(dt / MAX_STEP - 0.2));
            for (let i = 0; i < steps && gameState === 'PLAYING'; i++) updateGame(dt / steps);
            sceneDirty = true;
        }
        if (gameState !== 'MENU' && sceneDirty) {
            sceneDirty = false;
            renderScene();
        }
        loopErrors = 0;
    } catch (err) {
        if (loopErrors++ === 0) console.error('loop error:', err);
        resizeCanvas(true);
        if (loopErrors >= 30 && gameState === 'PLAYING') {
            loopErrors = 0;
            togglePause(); // 連續出錯時暫停，讓玩家可以重新開始
        }
    }
}

function boot() {
    bindUI();
    resizeCanvas();
    refreshStatsUI();
    populateBondSelects();
    renderCatTabs();
    renderEntityGrid();
    renderMapGrid();
    renderDiffGrid();
    updatePreviewCards();
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(mainLoop);
}

function getState() {
    return {
        player, balls, orbs, powerups, projectiles, traps, particles, effects, floatingTexts,
        currentMap, currentDiff, score, kills, elapsed, camX, camY, camZoom, viewW, viewH,
        ctx, mctx, settings, stats,
        showBanner, pushFeed, addFloatingText, addParticles, spawnOrb, spawnPowerup, sfx,
        setScore: (v) => { score = v; },
        addScore: (dv) => { score += dv; }
    };
}

function addMap(mapObj) {
    if (!mapObj || !mapObj.id) return null;
    const idx = MAPS.findIndex(m => m.id === mapObj.id);
    if (idx >= 0) MAPS[idx] = mapObj;
    else MAPS.push(mapObj);
    MAP_DICT.set(mapObj.id, mapObj);
    return mapObj;
}

function addDifficulty(diffObj) {
    if (!diffObj || !diffObj.id) return null;
    const idx = DIFFICULTIES.findIndex(d => d.id === diffObj.id);
    if (idx >= 0) DIFFICULTIES[idx] = diffObj;
    else DIFFICULTIES.push(diffObj);
    DIFF_DICT.set(diffObj.id, diffObj);
    return diffObj;
}

function addCategory(id, name) {
    if (!CATS.some(c => c.id === id)) CATS.push({ id, name });
}

function addFlag(id, drawFn) {
    FLAG_DRAWERS[id] = drawFn;
    flagCache.delete(id);
}

const api = {
    version: '1.0.0',
    assets: ASSETS,
    // 快速新增內容 API
    addEnt, addFlag, addBond, mkItem,
    addMap, addDifficulty, addCategory,
    // 開放核心表單
    ENTITIES, ENTITY_MAP, FLAG_DRAWERS, Q_SKILLS, Q_ORDER, DEFAULT_ITEMS,
    MAPS, MAP_DICT, DIFFICULTIES, DIFF_DICT, CATS, ACHIEVEMENTS, CLASSIC_BONDS,
    // 掛鉤與狀態
    hooks,
    onStart: (fn) => hooks.onStart.push(fn),
    onUpdate: (fn) => hooks.onUpdate.push(fn),
    onRender: (fn) => hooks.onRender.push(fn),
    getState,
    // 工具函式
    clamp, dist, rand, pick, normStr, drawRoundedRect, drawStar,
    selectDefaultEntity: (id) => { if (ENTITY_MAP.has(id)) selectedEntityId = id; },
    selectDefaultMap: (id) => { if (MAP_DICT.has(id)) selectedMapId = id; },
    selectDefaultDiff: (id) => { if (DIFF_DICT.has(id)) selectedDiffId = id; }
};

global.CB_API = api;

// 執行外部 Mod（若有）
if (typeof modFn === 'function') {
    try { modFn(api); } catch (err) { console.error('CB_BOOT modFn error:', err); }
}
if (Array.isArray(global.CB_MODS)) {
    for (const fn of global.CB_MODS) {
        if (typeof fn === 'function') {
            try { fn(api); } catch (err) { console.error('CB_MODS item error:', err); }
        }
    }
}

boot();
}

global.CB_BOOT = function (modFn) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => mountEngine(modFn), { once: true });
    } else {
        mountEngine(modFn);
    }
};
})(window);
