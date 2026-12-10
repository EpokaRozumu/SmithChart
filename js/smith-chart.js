




//todo: przetestuj dla różnych punktów czy te funkcje zawsze dają dobre odpowiedzi

function znajdzIzorezystancje(u,v) {
    return -(u**2+v**2-1)/(u**2-2*u+v**2+1)
}
function znajdzIzoreaktancje(u,v) {
    return (2*v)/((u-1)**2+v**2)
}
function znajdzIzosusceptancje(u,v) {
    return znajdzIzoreaktancje(-1*u,-1*v)
}
function znajdzIzokonduktancje(u,v) {
    return znajdzIzorezystancje(-1*u,v*-1)
}
function okragIzorezystancji(r) {
    var u = r/(r+1)
    var v = 0
    var radius = 1/(r+1)
    return {u:u, v:v, radius:radius}
}
function okragIzoreaktancji(x) {
    var u = 1;
    var v = 1/x;
    var radius = 1/Math.abs(x);
    return {u:u, v:v, radius:radius}
}
function okragIzokonduktancji(g) {
    let ok = okragIzorezystancji(g)
    return {u:-1*ok.u, v:ok.v*-1, radius:ok.radius}
}

function okragIzosusceptancji(b) {
    let ok = okragIzoreaktancji(b)
    return {u:-1*ok.u, v:-1*ok.v, radius:ok.radius}
}
function findClosestListValue(value, list) {
    let min_error = 99999999999
    let answer = null
    for (let i=0; i< list.length;i++) {
        error = Math.abs(list[i] - value)
        if (error < min_error ) {
            min_error = error
            answer = list[i]
        }
    }
    return answer
}

function snapUVToGrid(u,v) {
    let r = znajdzIzorezystancje(u,v)
    let x = znajdzIzoreaktancje(u,v)
    
    let snapped_r = findClosestListValue(r,wartosciSiatki)
    let snapped_x
    if (x >= 0) {
        snapped_x = findClosestListValue(x,wartosciSiatki)
    } else {
        snapped_x = -1*findClosestListValue(-1*x,wartosciSiatki)
    }
    let r_circle = okragIzorezystancji(snapped_r)
    let x_circle = okragIzoreaktancji(snapped_x)
    intersections = circleIntersections(r_circle.u, r_circle.v, r_circle.radius, x_circle.u, x_circle.v,x_circle.radius)
    
    if (dist(intersections[0].u, intersections[0].v,u,v) < dist(intersections[1].u, intersections[1].v,u,v) ) {
        return intersections[0]
    } else {
        return intersections[1]
    }
}
function snapUVtoCircle(u,v){
    //do koła jednostkowej konduktancji
    let circle = okragIzokonduktancji(1)
    intersections = circleIntersections(circle.u, circle.v, circle.radius,mouseArc.centerU, mouseArc.centerV, mouseArc.radius)
    if (intersections.length==0) {
        return {u:u, v:v}
    }
    if (intersections.length ==1) {
        return intersections[0]
    }
    if (dist(intersections[0].u, intersections[0].v,u,v) < dist(intersections[1].u, intersections[1].v,u,v) ) {
        return intersections[0]
    } else {
        return intersections[1]
    }
}
function drawSmithChart() {
    ctx.strokeStyle = "orange";
    ctx.lineWidth=0.8
    if (wybranoImpedancyjny) {
        for (let i=0; i<wartosciSiatki.length; i++) {
            let r = wartosciSiatki[i];
            let circle = okragIzorezystancji(r);
            drawCircle(circle.u, circle.v, circle.radius)
        }
        for (let i=0; i<wartosciSiatki.length; i++) {
            var x = wartosciSiatki[i];
            let circle = okragIzoreaktancji(x)
            drawCircle(circle.u,circle.v, circle.radius)
            circle = okragIzoreaktancji(-1*x)
            drawCircle(circle.u,circle.v, circle.radius)

        }
    }
    
    if (wybranoAdmitancyjny) {
        ctx.strokeStyle = "cadetblue"
        for (let i=0; i<wartosciSiatki.length; i++) {
            let g = wartosciSiatki[i];
            let circle = okragIzokonduktancji(g);
            drawCircle(circle.u, circle.v, circle.radius)
        }
        for (let i=0; i<wartosciSiatki.length; i++) {
            let  b = wartosciSiatki[i];
            let circle = okragIzosusceptancji(b)
            drawCircle(circle.u,circle.v, circle.radius)
            circle = okragIzosusceptancji(-1*b)
            drawCircle(circle.u,circle.v, circle.radius)

        }
    }
    //pozioma linia
    ctx.beginPath();
    ctx.moveTo(0, canvasHeight/2);
    ctx.lineTo(canvasWidth,canvasHeight/2);
    ctx.closePath();
    ctx.stroke();
    if (wybranoOkrag) {
        ctx.strokeStyle = "hotpink"
        let ok = okragIzokonduktancji(1)
        ctx.lineWidth = 2
        drawCircle(ok.u, ok.v, ok.radius)
    }


}