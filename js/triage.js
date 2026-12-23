/* Interactive SVG Triage Flowchart (grounded strictly in Lecture 2) */
window.NSTriage = {
  renderFlowchartSVG() {
    return `
      <svg viewBox="0 0 880 430" width="880" height="430" role="img" aria-label="Схема медицинской сортировки по триаж-системе в приемном отделении" xmlns="http://www.w3.org/2000/svg" style="font-family: Inter, -apple-system, Segoe UI, Arial, sans-serif;">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#536663"/>
          </marker>
        </defs>

        <!-- Background -->
        <rect x="0" y="0" width="880" height="430" rx="12" fill="#FAFDFC"/>

        <!-- Step 1: Admission -->
        <rect x="275" y="18" width="330" height="58" rx="10" fill="#E6F4F2" stroke="#087F75" stroke-width="1.8"/>
        <text x="440" y="42" text-anchor="middle" font-size="13.5" font-weight="700" fill="#075E58">Поступление пациента в приемное отделение</text>
        <text x="440" y="61" text-anchor="middle" font-size="11.5" fill="#172B2A">Первичная оценка обученной медсестрой и распределение потока</text>

        <!-- Lines to 3 zones -->
        <path d="M 440 76 L 440 104 L 150 104 L 150 128" fill="none" stroke="#536663" stroke-width="1.6" marker-end="url(#arrow)"/>
        <path d="M 440 76 L 440 128" fill="none" stroke="#536663" stroke-width="1.6" marker-end="url(#arrow)"/>
        <path d="M 440 76 L 440 104 L 730 104 L 730 128" fill="none" stroke="#536663" stroke-width="1.6" marker-end="url(#arrow)"/>

        <!-- RED ZONE -->
        <rect x="24" y="132" width="252" height="122" rx="10" fill="#FFF0F0" stroke="#C92A2A" stroke-width="2"/>
        <rect x="38" y="144" width="110" height="22" rx="11" fill="#C92A2A"/>
        <text x="93" y="159" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">КРАСНАЯ ЗОНА</text>
        <text x="38" y="185" font-size="12" font-weight="700" fill="#7A1A1A">1-я группа · Красный браслет</text>
        <text x="38" y="204" font-size="11" fill="#172B2A">Непосредственная угроза жизни</text>
        <text x="38" y="220" font-size="11" fill="#172B2A">или высокий риск ухудшения</text>
        <text x="38" y="238" font-size="10.8" font-weight="600" fill="#7A1A1A">→ В ПИТ без задержки и регистрации</text>

        <!-- YELLOW ZONE -->
        <rect x="314" y="132" width="252" height="122" rx="10" fill="#FFFBEB" stroke="#B77900" stroke-width="2"/>
        <rect x="328" y="144" width="110" height="22" rx="11" fill="#B77900"/>
        <text x="383" y="159" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">ЖЕЛТАЯ ЗОНА</text>
        <text x="328" y="185" font-size="12" font-weight="700" fill="#7C5100">2-я группа · Желтый браслет</text>
        <text x="328" y="204" font-size="11" fill="#172B2A">Потенциальная угроза здоровью,</text>
        <text x="328" y="220" font-size="11" fill="#172B2A">возможна прогрессия состояния</text>
        <text x="328" y="238" font-size="10.8" font-weight="600" fill="#7C5100">→ Наблюдение до 24 часов, диагностика</text>

        <!-- GREEN ZONE -->
        <rect x="604" y="132" width="252" height="122" rx="10" fill="#EEFBF3" stroke="#1A7F4B" stroke-width="2"/>
        <rect x="618" y="144" width="110" height="22" rx="11" fill="#1A7F4B"/>
        <text x="673" y="159" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">ЗЕЛЕНАЯ ЗОНА</text>
        <text x="618" y="185" font-size="12" font-weight="700" fill="#125C36">3-я группа · Зеленый браслет</text>
        <text x="618" y="204" font-size="11" fill="#172B2A">Нет непосредственной угрозы жизни</text>
        <text x="618" y="220" font-size="11" fill="#172B2A">и здоровью, стабильное состояние</text>
        <text x="618" y="238" font-size="10.8" font-weight="600" fill="#125C36">→ Смотровой кабинет, леч.-диагн. осмотр</text>

        <!-- Down arrows to reassessment -->
        <path d="M 150 254 L 150 282 L 440 282 L 440 294" fill="none" stroke="#536663" stroke-width="1.5" marker-end="url(#arrow)"/>
        <path d="M 440 254 L 440 294" fill="none" stroke="#536663" stroke-width="1.5" marker-end="url(#arrow)"/>
        <path d="M 730 254 L 730 282 L 440 282" fill="none" stroke="#536663" stroke-width="1.5"/>

        <!-- Reassessment box -->
        <rect x="200" y="296" width="480" height="44" rx="8" fill="#FFFFFF" stroke="#087F75" stroke-width="1.5"/>
        <text x="440" y="315" text-anchor="middle" font-size="12" font-weight="700" fill="#075E58">Повторная оценка врачом приемного отделения и ведение «Карты триажа»</text>
        <text x="440" y="331" text-anchor="middle" font-size="10.8" fill="#536663">При изменении состояния — перевод в соответствующую зону · при инфекции — в изолятор</text>

        <!-- Disposition arrows -->
        <path d="M 280 340 L 155 366" fill="none" stroke="#536663" stroke-width="1.4" marker-end="url(#arrow)"/>
        <path d="M 440 340 L 440 366" fill="none" stroke="#536663" stroke-width="1.4" marker-end="url(#arrow)"/>
        <path d="M 600 340 L 725 366" fill="none" stroke="#536663" stroke-width="1.4" marker-end="url(#arrow)"/>

        <!-- Outcomes -->
        <rect x="44" y="368" width="222" height="42" rx="8" fill="#EDF7FB" stroke="#0E6288" stroke-width="1.4"/>
        <text x="155" y="393" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0E6288">Госпитализация в профильное отделение</text>

        <rect x="329" y="368" width="222" height="42" rx="8" fill="#EDF7FB" stroke="#0E6288" stroke-width="1.4"/>
        <text x="440" y="393" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0E6288">Амбулаторное лечение (+ актив в ПМСП)</text>

        <rect x="614" y="368" width="222" height="42" rx="8" fill="#EDF7FB" stroke="#0E6288" stroke-width="1.4"/>
        <text x="725" y="393" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0E6288">Перевод в другую медорганизацию</text>
      </svg>
    `;
  }
};
