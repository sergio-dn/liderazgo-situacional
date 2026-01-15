document.addEventListener('DOMContentLoaded', () => {
    // --- APP FLOW ELEMENTS ---
    const landingContainer = document.getElementById('landingContainer');
    const startAppBtn = document.getElementById('startAppBtn');

    // --- WIZARD ELEMENTS & LOGIC ---
    const wizardContainer = document.getElementById('wizardContainer');
    const appContainer = document.getElementById('mainApp');
    const step1 = document.getElementById('step1');
    const step2 = document.getElementById('step2');
    const step3 = document.getElementById('step3');

    const wizTask1 = document.getElementById('wizTask1');
    const wizTask2 = document.getElementById('wizTask2');
    const wizTask3 = document.getElementById('wizTask3');

    const btnToStep2 = document.getElementById('btnToStep2');
    const btnToStep3 = document.getElementById('btnToStep3');
    const btnFinishWizard = document.getElementById('btnFinishWizard');

    const collabAssessmentGrid = document.getElementById('collabAssessmentGrid');
    const leaderAssessmentGrid = document.getElementById('leaderAssessmentGrid');

    // Export Button
    const exportPdfBtn = document.getElementById('exportPdfBtn');

    // Info Modal Elements
    const modelModal = document.getElementById('modelModal');
    const openModelInfoBtn = document.getElementById('openModelInfoBtn');
    const closeModelModal = document.getElementById('closeModelModal');
    const modalTaskList = document.getElementById('modalTaskList');

    // Wizard Data State
    const wizardData = {
        tasks: []
    };

    // --- LANDING LOGIC ---
    startAppBtn.addEventListener('click', () => {
        landingContainer.classList.add('hidden');
        wizardContainer.classList.remove('hidden');
    });

    function showStep(stepId) {
        document.querySelectorAll('.wizard-step').forEach(s => s.classList.remove('active'));
        document.getElementById(stepId).classList.add('active');
    }

    // --- WIZARD FLOW ---

    btnToStep2.addEventListener('click', () => {
        const t1 = wizTask1.value.trim();
        const t2 = wizTask2.value.trim();
        const t3 = wizTask3.value.trim();

        if (!t1 && !t2 && !t3) {
            alert("Por favor define al menos 1 tarea.");
            return;
        }

        wizardData.tasks = [];
        if (t1) wizardData.tasks.push({ id: 1, title: t1, collab: {}, leader: {} });
        if (t2) wizardData.tasks.push({ id: 2, title: t2, collab: {}, leader: {} });
        if (t3) wizardData.tasks.push({ id: 3, title: t3, collab: {}, leader: {} });

        renderAssessmentGrid('collab');
        showStep('step2');
    });

    btnToStep3.addEventListener('click', () => {
        saveAssessmentData('collab');
        renderAssessmentGrid('leader');
        showStep('step3');
    });

    btnFinishWizard.addEventListener('click', () => {
        saveAssessmentData('leader');
        initializeAppFromWizard();
    });

    function renderAssessmentGrid(context) {
        const container = context === 'collab' ? collabAssessmentGrid : leaderAssessmentGrid;
        container.innerHTML = '';

        wizardData.tasks.forEach(task => {
            const item = document.createElement('div');
            item.className = 'assessment-item';

            const compSliderId = `s_${context}_comp_${task.id}`;
            const compInputId = `i_${context}_comp_${task.id}`;
            const commSliderId = `s_${context}_comm_${task.id}`;
            const commInputId = `i_${context}_comm_${task.id}`;

            item.innerHTML = `
                <h3>${task.title}</h3>
                <div class="assessment-sliders">
                    <div class="form-group">
                        <label>Competencia (1-4)</label>
                        <div class="slider-input-row">
                            <input type="range" min="1" max="4" step="0.1" value="2.5" class="range-slider" id="${compSliderId}" data-task="${task.id}" data-metric="comp">
                            <input type="number" min="1" max="4" step="0.1" value="2.5" class="number-input" id="${compInputId}">
                        </div>
                        <div class="range-labels">
                            <span>Baja</span><span>Alta</span>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label>Motivación (1-4)</label>
                        <div class="slider-input-row">
                            <input type="range" min="1" max="4" step="0.1" value="2.5" class="range-slider" id="${commSliderId}" data-task="${task.id}" data-metric="comm">
                            <input type="number" min="1" max="4" step="0.1" value="2.5" class="number-input" id="${commInputId}">
                        </div>
                        <div class="range-labels">
                            <span>Baja</span><span>Alta</span>
                        </div>
                    </div>
                </div>
            `;
            container.appendChild(item);

            setupSync(compSliderId, compInputId);
            setupSync(commSliderId, commInputId);
        });
    }

    function setupSync(sliderId, inputId) {
        const slider = document.getElementById(sliderId);
        const input = document.getElementById(inputId);

        slider.addEventListener('input', () => {
            input.value = parseFloat(slider.value).toFixed(1);
        });

        input.addEventListener('input', () => {
            let val = parseFloat(input.value);
            if (val < 1) val = 1;
            if (val > 4) val = 4; // Max value is 4
            if (!isNaN(val)) {
                slider.value = val;
            }
        });

        input.addEventListener('blur', () => {
            let val = parseFloat(input.value);
            if (isNaN(val)) val = 2.5;
            if (val < 1) val = 1;
            if (val > 4) val = 4;
            input.value = val.toFixed(1);
            slider.value = val;
        });
    }

    function saveAssessmentData(context) {
        const container = context === 'collab' ? collabAssessmentGrid : leaderAssessmentGrid;
        const items = container.querySelectorAll('.assessment-item');

        items.forEach((item, index) => {
            const task = wizardData.tasks[index];
            const sliderComp = item.querySelector('[data-metric="comp"]');
            const sliderComm = item.querySelector('[data-metric="comm"]');

            task[context] = {
                comp: parseFloat(sliderComp.value),
                comm: parseFloat(sliderComm.value)
            };
        });
    }

    function initializeAppFromWizard() {
        wizardContainer.classList.add('hidden');
        appContainer.classList.remove('hidden');

        wizardData.tasks.forEach(t => {
            const newTaskItem = createTaskItem(t.title);
            const taskId = newTaskItem.id;
            const taskData = activeTasks.get(taskId);

            taskData.collab = t.collab;
            taskData.leader = t.leader;

            // Direct mapping: Value 1-4 maps to X/Y 1.0-4.0
            taskData.collab.x = t.collab.comp;
            taskData.collab.y = t.collab.comm;
            taskData.leader.x = t.leader.comp;
            taskData.leader.y = t.leader.comm;

            const emptyState = taskBank.querySelector('.empty-state');
            if (emptyState) emptyState.remove();
            taskBank.appendChild(newTaskItem);

            placeTaskOnBoard(taskId, taskData);
        });
        updateTaskCount();
    }

    function placeTaskOnBoard(taskId, taskData) {
        taskData.placed = true;
        updateSidebarState(taskId, true);

        const pinL = createPin(taskId, 'leader', taskData.title, taskData.shape, taskData.leader.x, taskData.leader.y);
        const pinC = createPin(taskId, 'collab', taskData.title, taskData.shape, taskData.collab.x, taskData.collab.y);
        const line = createConnection(taskId);

        connectionsLayer.appendChild(line);
        matrixBoard.appendChild(pinL);
        matrixBoard.appendChild(pinC);

        taskData.pinL = pinL;
        taskData.pinC = pinC;
        taskData.line = line;

        updateConnectionLine(taskId);
    }

    // --- INFO MODAL LOGIC ---
    openModelInfoBtn.addEventListener('click', () => {
        updateModalTaskList();
        modelModal.classList.remove('hidden');
    });

    closeModelModal.addEventListener('click', () => {
        modelModal.classList.add('hidden');
    });

    window.addEventListener('click', (e) => {
        if (e.target === modelModal) modelModal.classList.add('hidden');
    });

    function updateModalTaskList() {
        modalTaskList.innerHTML = '';
        if (activeTasks.size === 0) {
            modalTaskList.innerHTML = '<p style="text-align:center; color:#94a3b8; padding:1rem;">No hay tareas evaluadas aún.</p>';
            return;
        }

        activeTasks.forEach((data, id) => {
            // Task classification based ONLY on Leader's evaluation
            const comp = data.leader.comp;
            const mot = data.leader.comm;

            let level = "D4";
            let label = "Triunfador Independiente";

            // Inverted Logic SitLead:
            // High Comp (4) / High Mot (4) -> D4 (Delegar) -> Bottom Left
            // Low Comp (1) / High Mot (4) -> D1 (Dirigir) -> Bottom Right
            // Low Comp (1) / Low Mot (1) -> D2 (Persuadir) -> Top Right
            // High Comp (4) / Low Mot (1) -> D3 (Participar) -> Top Left

            if (comp <= 2.5) {
                if (mot > 2.5) { level = "D1"; label = "D1: Principiante Entusiasta"; }
                else { level = "D2"; label = "D2: Aprendiz Desilusionado"; }
            } else {
                if (mot <= 2.5) { level = "D3"; label = "D3: Ejecutor Cauteloso"; }
                else { level = "D4"; label = "D4: Triunfador Independiente"; }
            }

            const item = document.createElement('div');
            item.className = 'modal-task-item';
            item.innerHTML = `
                <strong>${data.title}</strong>
                <span class="task-level-tag level-tag-${level.toLowerCase()}">${label}</span>
            `;
            modalTaskList.appendChild(item);
        });
    }

    // --- APP ELEMENTS ---
    const taskInput = document.getElementById('taskInput');
    const addTaskBtn = document.getElementById('addTaskBtn');
    const taskBank = document.getElementById('taskBank');
    const taskCount = document.getElementById('taskCount');
    const matrixBoard = document.getElementById('matrixBoard');
    const connectionsLayer = document.getElementById('connectionsLayer');

    const detailOverlay = document.getElementById('detailOverlay');
    const closePanelBtn = document.getElementById('closePanelBtn');
    const detailTitle = document.getElementById('detailTitle');
    const detailPersona = document.getElementById('detailPersona');
    const detailDesc = document.getElementById('detailDesc');
    const detailNotes = document.getElementById('detailNotes');
    const sliderCompetence = document.getElementById('sliderCompetence');
    const sliderCommitment = document.getElementById('sliderCommitment');
    const valCompetence = document.getElementById('valCompetence');
    const valCommitment = document.getElementById('valCommitment');
    const deleteTaskPanelBtn = document.getElementById('deleteTaskPanelBtn');
    const ctxButtons = document.querySelectorAll('.ctx-btn');

    let taskCounter = 0;
    const activeTasks = new Map();
    let currentDetailTaskId = null;
    let currentContext = 'leader';
    const shapes = ['shape-circle', 'shape-rounded', 'shape-leaf', 'shape-pill'];

    function coordsToStats(x, y) {
        return {
            competence: parseFloat(x.toFixed(1)),
            commitment: parseFloat(y.toFixed(1))
        };
    }

    function statsToCoords(comp, comm) {
        return {
            x: comp,
            y: comm
        };
    }

    function createTaskItem(text, id = null) {
        if (!id) {
            taskCounter++;
            id = `task-${taskCounter}`;
        }

        const el = document.createElement('div');
        el.className = 'task-item';
        el.setAttribute('draggable', 'true');
        el.id = id;
        el.dataset.title = text;

        el.innerHTML = `
            <span>${text}</span>
            <button class="delete-btn">&times;</button>
        `;

        el.querySelector('.delete-btn').onclick = (e) => {
            e.stopPropagation();
            deleteTask(id);
        };

        el.addEventListener('dblclick', () => {
            openDetailPanel(id);
        });

        el.addEventListener('dragstart', handleDragStart);
        el.addEventListener('dragend', handleDragEnd);

        if (!activeTasks.has(id)) {
            activeTasks.set(id, {
                title: text,
                persona: '',
                desc: '',
                notes: '',
                leader: { x: 2.5, y: 2.5, comp: 2.5, comm: 2.5 },
                collab: { x: 2.5, y: 2.5, comp: 2.5, comm: 2.5 },
                shape: shapes[(taskCounter - 1) % shapes.length],
                pinL: null, pinC: null, line: null,
                placed: false
            });
        }
        return el;
    }

    function deleteTask(taskId) {
        const sidebarItem = document.getElementById(taskId);
        if (sidebarItem) sidebarItem.remove();

        const taskData = activeTasks.get(taskId);
        if (taskData) {
            removePinsFromBoard(taskData);
            activeTasks.delete(taskId);
        }
        if (currentDetailTaskId === taskId) closeDetailPanel();
        updateTaskCount();
    }

    function removePinsFromBoard(taskData) {
        if (taskData.pinL) taskData.pinL.remove();
        if (taskData.pinC) taskData.pinC.remove();
        if (taskData.line) taskData.line.remove();
        taskData.pinL = null;
        taskData.pinC = null;
        taskData.line = null;
        taskData.placed = false;
    }

    function updateSidebarState(taskId, isPlaced) {
        const item = document.getElementById(taskId);
        if (item) {
            if (isPlaced) item.classList.add('on-board');
            else item.classList.remove('on-board');
        }
    }

    function createPin(taskId, type, title, shapeClass, x, y) {
        const idNum = taskId.split('-')[1];
        const pin = document.createElement('div');
        pin.className = `pin pin-${type} ${shapeClass}`;
        pin.id = `${taskId}-${type}`;
        pin.draggable = true;
        pin.dataset.taskId = taskId;
        pin.dataset.type = type;
        pin.textContent = idNum;

        const taskData = activeTasks.get(taskId);
        const personaText = taskData.persona ? ` (${taskData.persona})` : '';
        pin.dataset.tooltip = `${type === 'leader' ? 'Líder' : 'Colab'}: ${title}${personaText}`;

        pin.addEventListener('dragstart', handlePinDragStart);
        pin.addEventListener('dragend', handlePinDragEnd);

        pin.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            currentContext = type;
            updateContextButtons();
            openDetailPanel(taskId);
        });

        // Behavior = 5 - Stat
        // Motivation (Y Behavior): 4 (Top) to 1 (Bottom)
        // Competence (X Behavior): 1 (Left) to 4 (Right)
        const behaviorX = 5 - x;
        const behaviorY = 5 - y;

        // Safety margin of 4% to prevent pins from being cut off at edges
        const percentX = 4 + ((behaviorX - 1) / 3) * 92;
        const percentY = 4 + ((4 - behaviorY) / 3) * 92;
        pin.style.left = `${percentX}%`;
        pin.style.top = `${percentY}%`;

        return pin;
    }

    function updatePinPosition(taskId, type, newStats) {
        const task = activeTasks.get(taskId);
        if (!task || !task.placed) return;

        const pin = type === 'leader' ? task.pinL : task.pinC;
        if (!pin) return;

        // Behavior = 5 - Stat
        const behaviorX = 5 - newStats.x;
        const behaviorY = 5 - newStats.y;

        const percentX = 4 + ((behaviorX - 1) / 3) * 92;
        const percentY = 4 + ((4 - behaviorY) / 3) * 92;
        pin.style.left = `${percentX}%`;
        pin.style.top = `${percentY}%`;
        updateConnectionLine(taskId);
    }

    function createConnection(taskId) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('class', 'connection-line');
        line.setAttribute('id', `${taskId}-line`);
        return line;
    }

    function addNewTask() {
        const text = taskInput.value.trim();
        if (text) {
            const newTask = createTaskItem(text);
            const emptyState = taskBank.querySelector('.empty-state');
            if (emptyState) emptyState.remove();
            taskBank.appendChild(newTask);
            taskInput.value = '';
            taskInput.focus();
            updateTaskCount();
        }
    }

    function updateTaskCount() {
        let unplacedCount = 0;
        activeTasks.forEach(t => { if (!t.placed) unplacedCount++; });
        taskCount.textContent = unplacedCount;
    }

    addTaskBtn.addEventListener('click', addNewTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addNewTask();
    });

    function openDetailPanel(taskId) {
        currentDetailTaskId = taskId;
        const data = activeTasks.get(taskId);
        if (!data) return;
        detailTitle.value = data.title;
        detailPersona.value = data.persona;
        detailDesc.value = data.desc;
        detailNotes.value = data.notes;
        loadContextStats();
        detailOverlay.classList.remove('hidden');
    }

    function loadContextStats() {
        if (!currentDetailTaskId) return;
        const data = activeTasks.get(currentDetailTaskId);
        const stats = data[currentContext];
        sliderCompetence.value = stats.comp;
        sliderCommitment.value = stats.comm;
        updateSliderLabels();
    }

    function updateContextButtons() {
        ctxButtons.forEach(btn => {
            if (btn.dataset.context === currentContext) btn.classList.add('active');
            else btn.classList.remove('active');
        });
    }

    ctxButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentContext = btn.dataset.context;
            updateContextButtons();
            loadContextStats();
        });
    });

    function closeDetailPanel() {
        detailOverlay.classList.add('hidden');
        currentDetailTaskId = null;
    }

    function saveTextDetails() {
        if (!currentDetailTaskId) return;
        const data = activeTasks.get(currentDetailTaskId);
        if (!data) return;
        data.title = detailTitle.value;
        data.persona = detailPersona.value;
        data.desc = detailDesc.value;
        data.notes = detailNotes.value;
        updateTooltips(data);
        const sidebarItem = document.getElementById(currentDetailTaskId);
        if (sidebarItem) sidebarItem.querySelector('span').textContent = data.title;
    }

    function handleSliderChange() {
        if (!currentDetailTaskId) return;
        const data = activeTasks.get(currentDetailTaskId);
        const comp = parseFloat(sliderCompetence.value);
        const comm = parseFloat(sliderCommitment.value);
        data[currentContext].comp = comp;
        data[currentContext].comm = comm;
        const newCoords = statsToCoords(comp, comm);
        data[currentContext].x = newCoords.x;
        data[currentContext].y = newCoords.y;

        if (data.placed) {
            updatePinPosition(currentDetailTaskId, currentContext, newCoords);
        }
        updateSliderLabels();
    }

    function updateSliderLabels() {
        valCompetence.textContent = `${parseFloat(sliderCompetence.value).toFixed(1)}/4`;
        valCommitment.textContent = `${parseFloat(sliderCommitment.value).toFixed(1)}/4`;
    }

    function updateTooltips(data) {
        if (data.pinL) {
            const personaText = data.persona ? ` (${data.persona})` : '';
            data.pinL.dataset.tooltip = `Líder: ${data.title}${personaText}`;
        }
        if (data.pinC) {
            const personaText = data.persona ? ` (${data.persona})` : '';
            data.pinC.dataset.tooltip = `Colab: ${data.title}${personaText}`;
        }
    }

    closePanelBtn.addEventListener('click', closeDetailPanel);
    deleteTaskPanelBtn.addEventListener('click', () => deleteTask(currentDetailTaskId));
    [detailTitle, detailPersona, detailDesc, detailNotes].forEach(el => {
        el.addEventListener('input', saveTextDetails);
    });
    [sliderCompetence, sliderCommitment].forEach(el => {
        el.addEventListener('input', handleSliderChange);
    });

    let draggedItem = null;
    let draggedSource = null;

    function handleDragStart(e) {
        draggedItem = this;
        draggedSource = 'sidebar';
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('source', 'sidebar');
        e.dataTransfer.setData('taskId', this.id);
    }
    function handleDragEnd(e) { draggedItem = null; }
    function handlePinDragStart(e) {
        draggedItem = this;
        draggedSource = 'board';
        setTimeout(() => this.style.opacity = '0.4', 0);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('source', 'board');
    }
    function handlePinDragEnd(e) {
        this.style.opacity = '';
        draggedItem = null;
    }

    matrixBoard.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    });

    matrixBoard.addEventListener('drop', (e) => {
        e.preventDefault();
        const rect = matrixBoard.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        // Map mouse position (0 to width) to grid value (1 to 4)
        // ratio = (bx - 1) / 3 -> bx = 1 + (ratio * 3) -> statX = 5 - bx = 5 - (1 + ratio * 3) = 4 - ratio * 3
        let gridX = 4 - (mouseX / rect.width) * 3;
        gridX = Math.round(gridX * 10) / 10;
        if (gridX < 1) gridX = 1; if (gridX > 4) gridX = 4;

        // ratio = (4 - by) / 3 -> 4 - by = ratio * 3 -> by = 4 - ratio * 3 -> statY = 5 - by = 5 - (4 - ratio * 3) = 1 + ratio * 3
        let gridY = 1 + (mouseY / rect.height) * 3;
        gridY = Math.round(gridY * 10) / 10;
        if (gridY < 1) gridY = 1; if (gridY > 4) gridY = 4;

        const behaviorX = 5 - gridX;
        const behaviorY = 5 - gridY;
        const percentX = 4 + ((behaviorX - 1) / 3) * 92;
        const percentY = 4 + ((4 - behaviorY) / 3) * 92;

        if (draggedSource === 'sidebar' && draggedItem) {
            const taskId = draggedItem.id;
            const taskData = activeTasks.get(taskId);
            if (taskData.placed) removePinsFromBoard(taskData);

            taskData.leader.x = gridX; taskData.leader.y = gridY;
            taskData.collab.x = gridX; taskData.collab.y = gridY;

            const stats = coordsToStats(gridX, gridY);
            taskData.leader.comp = stats.competence; taskData.leader.comm = stats.commitment;
            taskData.collab.comp = stats.competence; taskData.collab.comm = stats.commitment;

            placeTaskOnBoard(taskId, taskData);
            updateTaskCount();
            if (currentDetailTaskId === taskId) loadContextStats();
        }
        else if (draggedSource === 'board' && draggedItem) {
            const taskId = draggedItem.dataset.taskId;
            const type = draggedItem.dataset.type;
            const taskData = activeTasks.get(taskId);

            draggedItem.style.left = `${percentX}%`;
            draggedItem.style.top = `${percentY}%`;

            taskData[type].x = gridX;
            taskData[type].y = gridY;

            const stats = coordsToStats(gridX, gridY);
            taskData[type].comp = stats.competence;
            taskData[type].comm = stats.commitment;

            updateConnectionLine(taskId);
            if (currentDetailTaskId === taskId && currentContext === type) loadContextStats();
        }
    });

    function updateConnectionLine(taskId) {
        const taskData = activeTasks.get(taskId);
        if (!taskData || !taskData.pinL || !taskData.pinC) return;
        const { pinL, pinC, line } = taskData;
        const x1 = parseFloat(pinL.style.left);
        const y1 = parseFloat(pinL.style.top);
        const x2 = parseFloat(pinC.style.left);
        const y2 = parseFloat(pinC.style.top);
        line.setAttribute('x1', `${x1}%`);
        line.setAttribute('y1', `${y1}%`);
        line.setAttribute('x2', `${x2}%`);
        line.setAttribute('y2', `${y2}%`);
    }

    // --- PDF EXPORT LOGIC ---
    exportPdfBtn.addEventListener('click', async () => {
        const { jsPDF } = window.jspdf;
        const boardCanvas = await html2canvas(document.querySelector('.matrix-container'), {
            scale: 2,
            useCORS: true
        });
        const boardImgData = boardCanvas.toDataURL('image/png');
        const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' });
        const m = 15;
        const width = doc.internal.pageSize.getWidth();
        const height = doc.internal.pageSize.getHeight();

        // Title and Header
        doc.setFontSize(22);
        doc.setTextColor(234, 88, 12); // #ea580c ($orange-600)
        doc.setFont(undefined, 'bold');
        doc.text("Liderazgo Situacional - Informe de Evaluación", m, m + 10);

        doc.setFontSize(10);
        doc.setTextColor(148, 163, 184); // #94a3b8
        doc.setFont(undefined, 'normal');
        doc.text(`Generado: ${new Date().toLocaleDateString('es-ES')}`, m, m + 17);

        // Add Graph Image
        const imgW = 115;
        const imgH = (boardCanvas.height / boardCanvas.width) * imgW;
        doc.addImage(boardImgData, 'PNG', m, m + 25, imgW, imgH);

        // Add Legend in PDF
        const legendX = m;
        const legendY = m + 25 + imgH + 8;

        doc.setFontSize(9);
        doc.setTextColor(51, 65, 85);
        doc.setFont(undefined, 'bold');
        doc.text(" REFERENCIAS DEL GRÁFICO", legendX, legendY);

        doc.setFont(undefined, 'normal');
        // Leader
        doc.setFillColor(249, 115, 22); // Orange-500
        doc.circle(legendX + 4, legendY + 6, 2, 'F');
        doc.text("Líder (Percepción de su estilo)", legendX + 10, legendY + 7);

        // Collab
        doc.setDrawColor(249, 115, 22);
        doc.setLineWidth(0.5);
        doc.circle(legendX + 4, legendY + 13, 2, 'S');
        doc.text("Colaborador (Percepción del equipo)", legendX + 10, legendY + 14);

        // --- DIGITAL Table Section ---
        const tableX = m + imgW + 10;
        const tableY = m + 28;
        const colWidth = 23;
        const taskColWidth = 35;
        const rowHeight = 10;
        let cursorY = tableY;



        // --- PREMIUM DEFINITIONS BOX (PDF) ---
        const defBoxW = 75;
        const defBoxH = 22;
        const defBoxX = m;
        const defBoxY = legendY + 22;

        doc.setDrawColor(249, 115, 22); // Orange-500
        doc.setLineWidth(0.5);
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(defBoxX, defBoxY, defBoxW, defBoxH, 2, 2, 'FD');

        doc.setFontSize(9);
        doc.setTextColor(234, 88, 12);
        doc.setFont(undefined, 'bold');
        doc.text(" CONCEPTOS CLAVE", defBoxX + 4, defBoxY + 7);

        doc.setFontSize(7.5);
        doc.setTextColor(71, 85, 105);
        doc.setFont(undefined, 'normal');

        const compText = "COMPETENCIA: Capacidad técnica, habilidades y experiencia demostrada.";
        const motText = "MOTIVACIÓN: Disposición, seguridad emocional y compromiso.";

        const compLines = doc.splitTextToSize(compText, defBoxW - 8);
        const motLines = doc.splitTextToSize(motText, defBoxW - 8);

        doc.text(compLines, defBoxX + 4, defBoxY + 11);
        doc.text(motLines, defBoxX + 4, defBoxY + 17);

        // Header Background for Category (Motivación / Competencia)
        doc.setFillColor(30, 41, 59); // Slate-800
        doc.roundedRect(tableX + taskColWidth, cursorY, colWidth * 2, rowHeight, 1.5, 1.5, 'F');
        doc.roundedRect(tableX + taskColWidth + (colWidth * 2), cursorY, colWidth * 2, rowHeight, 1.5, 1.5, 'F');

        // Orange Accent Bar
        doc.setFillColor(249, 115, 22); // Orange-500
        doc.rect(tableX + taskColWidth, cursorY, colWidth * 2, 0.8, 'F');
        doc.rect(tableX + taskColWidth + (colWidth * 2), cursorY, colWidth * 2, 0.8, 'F');

        doc.setFontSize(9);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(255, 255, 255);
        doc.text("MOTIVACIÓN", tableX + taskColWidth + colWidth, cursorY + 6.5, { align: 'center' });
        doc.text("COMPETENCIA", tableX + taskColWidth + (colWidth * 3), cursorY + 6.5, { align: 'center' });

        cursorY += rowHeight + 2;

        // Task Header background (with rounding)
        doc.setFillColor(241, 245, 249); // Slate-100
        doc.roundedRect(tableX, cursorY, taskColWidth + (colWidth * 4), rowHeight, 1, 1, 'F');

        doc.setTextColor(71, 85, 105); // Slate-600
        doc.setFontSize(8);
        doc.text("TAREA", tableX + 3, cursorY + 6.5);

        const subHeaders = ["LÍDER", "COLAB.", "LÍDER", "COLAB."];
        subHeaders.forEach((text, i) => {
            const sx = tableX + taskColWidth + (i * colWidth);
            doc.text(text, sx + (colWidth / 2), cursorY + 6.5, { align: 'center' });
        });

        cursorY += rowHeight;

        // Data Rows with Text Wrapping
        doc.setFont(undefined, 'normal');
        doc.setFontSize(10);

        activeTasks.forEach((data, index) => {
            const taskLines = doc.splitTextToSize(data.title, taskColWidth - 6);
            const lineH = 4.5;
            const rowH = Math.max(rowHeight, taskLines.length * lineH + 4);

            // Zebra Striping (with rounding)
            if (index % 2 === 1) {
                doc.setFillColor(250, 250, 250);
                doc.roundedRect(tableX, cursorY, taskColWidth + (colWidth * 4), rowH, 0.8, 0.8, 'F');
            }

            // Task Name (Wrapped)
            doc.setTextColor(30, 41, 59);
            doc.setFont(undefined, 'bold');
            doc.text(taskLines, tableX + 3, cursorY + 6);

            // Numerical Values
            doc.setFont(undefined, 'normal');
            doc.setTextColor(51, 65, 85);

            const values = [
                data.leader.comm.toFixed(1),
                data.collab.comm.toFixed(1),
                data.leader.comp.toFixed(1),
                data.collab.comp.toFixed(1)
            ];

            values.forEach((val, i) => {
                const vx = tableX + taskColWidth + (i * colWidth);
                doc.text(val, vx + (colWidth / 2), cursorY + 6, { align: 'center' });
            });

            // Subtler separator
            doc.setDrawColor(241, 245, 249);
            doc.line(tableX, cursorY + rowH, tableX + taskColWidth + (colWidth * 4), cursorY + rowH);

            cursorY += rowH;
        });

        doc.save("liderazgo-situacional-reporte.pdf");
    });
});
