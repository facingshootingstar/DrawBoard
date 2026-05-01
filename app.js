// DrawBoard — Canvas Drawing App
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let tool = 'pen', color = '#ffffff', drawing = false, history = [], startX, startY, snapshot;

function resize() { const r = canvas.getBoundingClientRect(); canvas.width = r.width; canvas.height = r.height; redraw(); }
window.addEventListener('resize', resize);
document.addEventListener('DOMContentLoaded', resize);

function setTool(t) { tool = t; document.querySelectorAll('.tool[data-tool]').forEach(b => b.classList.toggle('active', b.dataset.tool === t)); }
function setColor(c) { color = c; document.getElementById('color').value = c; }
function getSize() { return +document.getElementById('brush-size').value; }

canvas.addEventListener('mousedown', e => {
    drawing = true;
    startX = e.offsetX; startY = e.offsetY;
    snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    if (tool === 'pen' || tool === 'eraser') {
        ctx.beginPath(); ctx.moveTo(startX, startY);
    }
    if (tool === 'text') {
        const text = prompt('Enter text:');
        if (text) {
            saveState();
            ctx.font = `${getSize() * 5}px Inter`; ctx.fillStyle = color;
            ctx.fillText(text, startX, startY);
        }
        drawing = false;
    }
});

canvas.addEventListener('mousemove', e => {
    if (!drawing) return;
    const x = e.offsetX, y = e.offsetY;
    if (tool === 'pen') {
        ctx.strokeStyle = color; ctx.lineWidth = getSize(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.lineTo(x, y); ctx.stroke();
    } else if (tool === 'eraser') {
        ctx.strokeStyle = '#0a0a12'; ctx.lineWidth = getSize() * 3; ctx.lineCap = 'round';
        ctx.lineTo(x, y); ctx.stroke();
    } else {
        ctx.putImageData(snapshot, 0, 0);
        ctx.strokeStyle = color; ctx.lineWidth = getSize(); ctx.lineCap = 'round';
        if (tool === 'line') { ctx.beginPath(); ctx.moveTo(startX, startY); ctx.lineTo(x, y); ctx.stroke(); }
        else if (tool === 'rect') { ctx.strokeRect(startX, startY, x - startX, y - startY); }
        else if (tool === 'circle') {
            const rx = Math.abs(x - startX) / 2, ry = Math.abs(y - startY) / 2;
            const cx = startX + (x - startX) / 2, cy = startY + (y - startY) / 2;
            ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        }
    }
});

canvas.addEventListener('mouseup', () => { if (drawing) { saveState(); drawing = false; } });
canvas.addEventListener('mouseleave', () => { if (drawing) { saveState(); drawing = false; } });

function saveState() { history.push(ctx.getImageData(0, 0, canvas.width, canvas.height)); if (history.length > 30) history.shift(); }
function undo() { if (history.length > 1) { history.pop(); ctx.putImageData(history[history.length - 1], 0, 0); } else if (history.length === 1) { history.pop(); ctx.clearRect(0, 0, canvas.width, canvas.height); } }
function redraw() { if (history.length) ctx.putImageData(history[history.length - 1], 0, 0); }
function clearCanvas() { ctx.clearRect(0, 0, canvas.width, canvas.height); saveState(); }
function saveCanvas() { const a = document.createElement('a'); a.download = 'drawboard.png'; a.href = canvas.toDataURL(); a.click(); }

// Keyboard shortcuts
document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
    if (e.key === 'b') setTool('pen'); if (e.key === 'l') setTool('line');
    if (e.key === 'r') setTool('rect'); if (e.key === 'c') setTool('circle'); if (e.key === 'e') setTool('eraser');
});
