const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

OFFSET_Y = 0;

function draw_axis() {

    ctx.beginPath();
    ctx.moveTo(-1e6, OFFSET_Y);
    ctx.lineTo(1e6, OFFSET_Y);

    ctx.moveTo(0, -1e6);
    ctx.lineTo(0, 1e6);

    ctx.stroke();
}


function setCamera(scale, camX, camY) {

    ctx.setTransform(1, 0, 0, 1, 0, 0);

    ctx.translate(WIDTH/2, HEIGHT/2);

    ctx.translate(WIDTH/2 + camX, HEIGHT/2 + camY);

    ctx.scale(scale, scale);
}

function draw_parabola(a, b, c) {
    ctx.beginPath();

    D = Math.pow(b) - 4 * a * c;
    Vx = -b / (2 * a);
    Vy = -D / (4 * a);
    ctx.moveTo(Vx, Vy);

        

    for (let x = -20000; x <= 20000; x += 0.1) {

        const y = a * x * x + b * x + c;

        const drawX = x;
        const drawY = -y + OFFSET_Y;

        if (x === -200)
            ctx.moveTo(drawX, drawY);
        else
            ctx.lineTo(drawX, drawY);
    }

    ctx.stroke();
}

function get_vertex_cords(a, b, c) {
    D = Math.pow(b) - 4 * a * c;
    Vx = -b / (2 * a);
    Vy = -D / (4 * a);
    return [Vx, Vy];
}

function get_abc() {
    out = []
    out[0] = Number(document.getElementById("a").value) != null ? Number(document.getElementById("a").value) : 0;
    out[1] = Number(document.getElementById("b").value) != null ? Number(document.getElementById("b").value) : 0;
    out[2] = Number(document.getElementById("cn").value) != null ? Number(document.getElementById("cn").value) : 0;

    for (let i = 0; i < 3; i++){
        if (out[i] === 0) continue;
        if (out[i] == null || out[i] == ""){ 
            alert("Insert all parameters");
            return null;
        }
    }
    return out;
}

function update_formula() {
    let formula = document.getElementById("formula");
    const abc = get_abc();
    formula.innerText = `y = ${abc[0]}x² + ${abc[1]}x + ${abc[2]}`;
}

function get_scale(){
    return document.getElementById("scale").value;
}

function update_vals(vals) {
    document.getElementById("delta").innerText = `Δ: ${vals[0]}`;
    document.getElementById("x1").innerText = `x1: ${vals[1]}`;
    document.getElementById("x2").innerText = `x2: ${vals[2]}`;
}

function get_vals(a, b, c) {
    out = []
    out[0] = b*b - 4 * a * c;
    out[1] = Math.round(((-b + Math.sqrt(out[0]))/(2 * a))*10)/10;
    out[2] = Math.round(((-b - Math.sqrt(out[0]))/(2 * a))*10)/10;

    return out;
}

function get_symbol(){
    const allowed = [">", "<", "<=", ">="];
    const val = document.getElementById("diseq").value;
    for (let i = 0; i < allowed.length; i++) {
        if (val == allowed[i]) return val;
    }
    if (val != "") alert("Simbolo disequazione invalido");
    return null;
}

const outcomes = ["per ogni", "mai"]
function negative_delta(symbol, a){
    if (a > 0){
        if (symbol == ">" || symbol == ">=") return outcomes[0];
        else return outcomes[1];
    } else {
        if (symbol == "<" || symbol == "<=") return outcomes[0];
        else return outcomes[1];
    }
    return null;
}

function display_result(result) {
    document.getElementById("result").innerText = result;
}

function compute_results() {
    if (!get_symbol()) return;
    abc = get_abc();
    a = abc[0];
    vals = get_vals(abc[0], abc[1], abc[2]);
    symbol = get_symbol()
    out = ""
    if (vals[0] < 0) { // delta minore di 0
       outer = negative_delta(symbol, a);
       if (outer == outcomes[0]) out = "∀x∈R";
       else out = "impossibile";

       display_result(out);
       return;
    }
    if (vals[0] == 0) {
        out = `∀x∈R`;
        if (symbol != ">=" || symbol != "<=") out += ` con x≠${-abc[1]/(2*abc[0])}`;
        display_result(out);
        return
    }
    
    if (a > 0) {
        if (symbol == ">" || symbol == ">=") out = `x${symbol}${Math.max(vals[1], vals[2])} & x${symbol == ">"? "<" : "<="}${Math.min(vals[1], vals[2])}`
        else out = `${Math.min(vals[2], vals[1])}${symbol == "<"? symbol : "<="}x${symbol == "<"? symbol : "<="}${Math.max(vals[2], vals[1])}`
        display_result(out);
    }

    if (a < 0) {
        if (symbol == ">" || symbol == ">=") out = `${Math.min(vals[2], vals[1])}${symbol == "<"? symbol : "<="}x${symbol == "<"? symbol : "<="}${Math.max(vals[2], vals[1])}`;
        else out = `x${symbol}${Math.max(vals[1], vals[2])} & x${symbol == ">"? "<" : "<="}${Math.min(vals[1], vals[2])}`;
        display_result(out);
    }
    
}

function submit() {
    abc = get_abc();
    if (abc != null) {
        ctx.clearRect(-WIDTH/2, -HEIGHT/2, WIDTH, HEIGHT);
        ctx.translate(WIDTH / 2, HEIGHT / 2);
        V = get_vertex_cords(abc[0], abc[1], abc[2]);
        setCamera(get_scale(), V[0], V[1]);
        draw_parabola(abc[0], abc[1], abc[2]);
        draw_axis();
        update_formula();
        update_vals(get_vals(abc[0], abc[1], abc[2]));
        if (get_symbol()) compute_results();
    }
}