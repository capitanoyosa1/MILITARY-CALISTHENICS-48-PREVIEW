(function(){
  const mobility = [
    ["Bombeo de tobillos: 8","Flexión y extensión de codos: 5","Abrir y cerrar manos: 8"],
    ["Flexión y extensión de codos: 6","Movilidad de muñecas: 5 por sentido","Abrir y cerrar manos: 8"],
    ["Bombeo de tobillos: 10","Movilidad de dedos de los pies: 8","Movilidad de muñecas: 5 por sentido"],
    ["Movilidad de hombros: 5","Abrir y cerrar manos: 8","Bombeo de tobillos: 8"],
    ["Flexión y extensión de codos: 6","Bombeo de tobillos: 10","Abrir y cerrar manos: 10"],
    ["Flexión y extensión de codos: 6","Movilidad de hombros: 6","Movilidad de muñecas: 6 por sentido"],
    ["Bombeo de tobillos: 8","Abrir y cerrar manos: 8"]
  ];
  const mobility2 = [
    ["Bombeo de tobillos: 12","Flexión y extensión de codos: 8","Abrir y cerrar manos: 12"],
    ["Flexión y extensión de codos: 8","Movilidad de muñecas: 6 por sentido","Movilidad de hombros: 6"],
    ["Bombeo de tobillos: 12","Movilidad de dedos de los pies: 10","Movilidad de muñecas: 6 por sentido"],
    ["Movilidad de hombros: 6","Abrir y cerrar manos: 12","Bombeo de tobillos: 10"],
    ["Flexión y extensión de codos: 8","Bombeo de tobillos: 12","Abrir y cerrar manos: 12"],
    ["Movilidad de hombros: 8","Movilidad de muñecas: 8 por sentido","Flexión y extensión de codos: 8"],
    ["Bombeo de tobillos: 10","Abrir y cerrar manos: 10"]
  ];
  const mobility3 = [
    ["Bombeo de tobillos: 15","Movilidad de dedos de los pies: 12","Flexión y extensión de codos: 10"],
    ["Flexión y extensión de codos: 10","Movilidad de muñecas: 8 por sentido","Movilidad de hombros: 8"],
    ["Bombeo de tobillos: 15","Movilidad de dedos de los pies: 12","Movilidad de muñecas: 8 por sentido"],
    ["Movilidad de hombros: 8","Abrir y cerrar manos: 12","Bombeo de tobillos: 10"],
    ["Flexión y extensión de codos: 12","Movilidad de hombros: 8","Abrir y cerrar manos: 15"],
    ["Bombeo de tobillos: 15","Movilidad de dedos de los pies: 12","Movilidad de hombros: 8"],
    ["Bombeo de tobillos: 10","Abrir y cerrar manos: 10"]
  ];
  const base4 = [
    ["Flexión y extensión de codos: 12","Movilidad de hombros: 10","Abrir y cerrar manos: 17"],
    ["Bombeo de tobillos: 17","Movilidad de dedos de los pies: 14","Movilidad de muñecas: 10 por sentido"],
    ["Flexión y extensión de codos: 14","Movilidad de hombros: 10","Abrir y cerrar manos: 17"],
    ["Bombeo de tobillos: 12","Movilidad de hombros: 8","Abrir y cerrar manos: 12"],
    ["Bombeo de tobillos: 17","Movilidad de dedos de los pies: 14","Flexión y extensión de codos: 12","Movilidad de hombros: 10"],
    ["Flexión y extensión de codos: 14","Movilidad de hombros: 10","Abrir y cerrar manos: 17"],
    ["Bombeo de tobillos: 12","Flexión y extensión de codos: 8","Abrir y cerrar manos: 12"]
  ];
  const resistance = [[15,15,20,0,20,20,0],[20,20,25,0,25,25,0],[25,25,30,0,30,30,0]];
  const functional = [
    [["Extensión alterna de rodilla sentado: 5 por pierna","Elevación alterna de talones sentado: 8","Marcha sentado: 5 por pierna"],["Extensión de rodilla: 5 por pierna","Elevación de puntas de pies: 8","Marcha sentado: 5 por pierna"],["Extensión de rodilla: 6 por pierna","Elevación de talones: 10","Marcha sentado: 6 por pierna"],[],["Marcha sentado: 6 por pierna","Extensión de rodilla: 6 por pierna","Elevación de puntas de pies: 10"],["Elevación de talones: 10","Extensión de rodilla: 6 por pierna","Marcha sentado: 6 por pierna"],[]],
    [["Extensión alterna de rodilla sentado: 7 por pierna","Elevación alterna de talones sentado: 10","Marcha sentado: 7 por pierna"],["Extensión de rodilla: 7 por pierna","Elevación de puntas de pies: 10","Separación alterna de rodillas: 7 por lado"],["Marcha sentado: 8 por pierna","Elevación de talones: 12","Extensión de rodilla: 7 por pierna"],[],["Marcha sentado: 8 por pierna","Extensión de rodilla: 8 por pierna","Elevación de puntas de pies: 12"],["Elevación de talones: 12","Separación alterna de rodillas: 8 por lado","Marcha sentado: 8 por pierna"],[]],
    [["Extensión alterna de rodilla sentado: 8 por pierna","Elevación alterna de talones sentado: 12","Marcha sentado: 7 por pierna"],["Extensión de rodilla: 8 por pierna","Elevación de puntas de pies: 12","Separación alterna de rodillas: 7 por lado"],["Marcha sentado: 8 por pierna","Elevación de talones: 14","Extensión de rodilla: 8 por pierna"],[],["Marcha sentado: 8 por pierna","Extensión de rodilla: 9 por pierna","Elevación de puntas de pies: 14"],["Elevación de talones: 14","Separación alterna de rodillas: 9 por lado","Marcha sentado: 8 por pierna"],[]]
  ];
  const muscle = [
    [
      ["Presión de palmas: 3 × 5 s","Flexión de codo con autorresistencia: 5 por brazo","Extensión de codo suave con autorresistencia: 5 por brazo","Retracción escapular: 8"],
      ["Contracción de cuádriceps: 5 × 5 s por pierna","Aproximación de rodillas: 5 × 5 s","Elevación de talones: 10","Elevación de puntas: 10"],
      ["Retracción escapular: 8","Flexión de codo con autorresistencia: 5 por brazo","Separación suave de codos: 5","Apretar y soltar manos: 8"],
      [],
      ["Contracción de glúteos sentado: 5 × 5 s","Presión de talón contra el suelo: 5 × 5 s por pierna","Contracción abdominal suave: 5 × 5 s","Elevación de talones: 10"],
      ["Flexión de codo con autorresistencia: 6 por brazo","Extensión de codo suave: 5 por brazo","Presión de palmas: 3 × 5 s","Retracción escapular: 8"],
      []
    ],
    [
      ["Presión de palmas: 4 × 6 s","Flexión de codo con autorresistencia: 6 por brazo","Extensión de codo suave: 6 por brazo","Retracción escapular: 10"],
      ["Contracción de cuádriceps: 6 × 5 s por pierna","Aproximación de rodillas: 6 × 6 s","Elevación de talones: 12","Elevación de puntas: 12"],
      ["Retracción escapular: 10","Flexión de codo con autorresistencia: 6 por brazo","Separación suave de codos: 6","Apretar y soltar manos: 10"],
      [],
      ["Contracción de glúteos sentado: 6 × 6 s","Presión de talón contra el suelo: 6 × 5 s por pierna","Contracción abdominal suave: 6 × 5 s","Elevación de talones: 12"],
      ["Flexión de codo con autorresistencia: 7 por brazo","Extensión de codo suave: 6 por brazo","Presión de palmas: 4 × 6 s","Retracción escapular: 10"],
      []
    ],
    [
      ["Presión de palmas: 4 × 7 s","Flexión de codo con autorresistencia: 7 por brazo","Extensión de codo suave: 7 por brazo","Retracción escapular: 12","Separación suave de codos: 7"],
      ["Contracción de cuádriceps: 7 × 6 s por pierna","Aproximación de rodillas: 7 × 6 s","Elevación de talones: 14","Elevación de puntas: 14"],
      ["Retracción escapular: 12","Flexión de codo con autorresistencia: 7 por brazo","Separación suave de codos: 7","Apretar y soltar manos: 12","Movilidad controlada de hombros: 8"],
      [],
      ["Contracción de glúteos sentado: 7 × 7 s","Presión de talón contra el suelo: 7 × 6 s por pierna","Contracción abdominal suave: 7 × 6 s","Elevación de talones: 14","Separación alterna de rodillas: 8 por lado"],
      ["Flexión de codo con autorresistencia: 8 por brazo","Extensión de codo suave: 7 por brazo","Presión de palmas: 4 × 7 s","Retracción escapular: 12","Separación suave de codos: 7"],
      []
    ]
  ];
  const warm = ["Calentamiento: movilidad suave de hombros 5; tobillos 8; respiración tranquila 5 ciclos.","Calentamiento: muñecas 5 por sentido; tobillos 8; respiración tranquila 5 ciclos.","Calentamiento: hombros 5; codos 5; respiración tranquila 5 ciclos.","Recuperación: movilidad suave, sin trabajo muscular adicional.","Calentamiento: muñecas 5 por sentido; tobillos 8; respiración tranquila 5 ciclos.","Calentamiento: hombros 5; muñecas 5 por sentido; respiración tranquila 5 ciclos.","Recuperación: movilidad suave, sin trabajo muscular adicional."];
  function list(items){return items&&items.length?'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'<p>Día de recuperación: sin sesión adicional de esta capacidad.</p>'}
  function render(day){
    const week=Math.ceil(day/7),dow=(day-1)%7;
    let mob, res=0, fun=[], mus=[];
    const stage=week<=3?1:week<=6?2:week<=9?3:4;
    if(week===1) mob=mobility[dow];
    else if(week===2) mob=mobility2[dow];
    else if(week===3) mob=mobility3[dow];
    else if(week<=6){mob=base4[dow];res=resistance[week-4][dow];}
    else {mob=base4[dow];res=resistance[2][dow];fun=functional[Math.min(week-7,2)][dow]||[];if(week>=10)mus=muscle[week-10][dow]||[];}
    const sections=[
      '<div class="warning"><strong>Borrador de rutina:</strong> contenido organizado para consulta y revisión. No sustituye una valoración individual. No inicies ni progreses ejercicios nuevos sin confirmar que son apropiados para tus antecedentes y síntomas. Detén cualquier movimiento que provoque dolor creciente o síntomas nuevos.</div>',
      '<h3>Calentamiento</h3><p>'+warm[dow]+'</p>',
      '<h3>Movilidad, flexibilidad y coordinación</h3>'+list(mob)
    ];
    if(stage>=2){
      sections.push('<h3>Resistencia</h3>'+(res?'<p>Movimiento alterno de brazos sentado: <strong>'+res+' segundos</strong>.</p>':'<p>Día de recuperación: sin intervalo adicional de resistencia.</p>'));
    }
    if(stage>=3){
      sections.push('<h3>Fuerza funcional</h3>'+list(fun));
    }
    if(stage>=4){
      sections.push('<h3>Trabajo muscular por grupos</h3>'+list(mus));
      sections.push('<h3>Espalda baja y estabilizadores profundos</h3><p>La selección de ejercicios específicos para esta zona debe quedar individualizada por el profesional que revise tu historial. No se prescriben hiperextensiones, planchas ni posiciones de suspensión del tronco.</p>');
    }
    const sumDose=(items)=>items.reduce((total,item)=>{const matches=String(item).match(/\d+/g)||[];return total+matches.reduce((sum,value)=>sum+Number(value),0)},0);
    const mobilityTotal=sumDose(mob);
    const functionalTotal=sumDose(fun);
    const muscleTotal=sumDose(mus);
    const chartRows=[['Movilidad y coordinación',mobilityTotal,'repeticiones indicadas'],...(stage>=2?[['Resistencia',res,'segundos']]:[]),...(stage>=3?[['Fuerza funcional',functionalTotal,'repeticiones indicadas']]:[]),...(stage>=4?[['Trabajo muscular',mus.length,'ejercicios indicados']]:[])];
    const chartMax=Math.max(1,...chartRows.map(x=>x[1]));
    const chart='<section class="day-achievement" aria-label="Carga programada para este día"><h3>Gráfica de trabajo programado para hoy</h3><p>La gráfica resume la cantidad indicada en la rutina; no representa resultados físicos ni ejercicios completados. Registra lo que realmente hiciste al terminar.</p>'+chartRows.map(([label,value,unit])=>'<div class="achievement-row"><div class="achievement-label"><strong>'+label+'</strong><span>'+value+' '+unit+'</span></div><div class="achievement-track"><span style="width:'+Math.round(value/chartMax*100)+'%"></span></div></div>').join('')+'</section>';
    sections.push('<p><strong>Registro:</strong> anota repeticiones completadas, segundos, comodidad y cualquier síntoma. No entrenes hasta el agotamiento.</p>');
    return '<div class="routine-day"><p><strong>Etapa '+stage+' · Semana '+week+' · Día '+day+'</strong></p>'+sections.join('')+chart+'</div>';
  }
  window.MC48_getDailyMetrics=function(day){
    const week=Math.ceil(day/7),dow=(day-1)%7;
    let mob,res=0,fun=[],mus=[];
    const stage=week<=3?1:week<=6?2:week<=9?3:4;
    if(week===1)mob=mobility[dow];
    else if(week===2)mob=mobility2[dow];
    else if(week===3)mob=mobility3[dow];
    else if(week<=6){mob=base4[dow];res=resistance[week-4][dow];}
    else{mob=base4[dow];res=resistance[2][dow];fun=functional[Math.min(week-7,2)][dow]||[];if(week>=10)mus=muscle[week-10][dow]||[];}
    const sum=(items)=>items.reduce((total,item)=>{const matches=String(item).match(/\\d+/g)||[];return total+matches.reduce((a,b)=>a+Number(b),0)},0);
    return {day,week,stage,mobility:sum(mob),resistance:res,functional:sum(fun),muscle:mus.length};
  };
  window.MC48_renderRoutine=render;
})();