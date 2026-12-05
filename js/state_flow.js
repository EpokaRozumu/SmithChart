
//tej funkcji teraz nie muszę zmieniać
function drawCurrentMouseArc(mu,mv) {
    //rysuje właśnie edytowaną krzywą na podstawie dostępnych danych
    //TODO: błąd - możliwe jest narysowanie końca łuku w nieprecyzyjnym miejscu
    ctx.strokeStyle = "red";
    if (narzedzie_edycji==ODCZYT || narzedzie_edycji==DODAWANIE_PUNKTU) {
        return;
    }
    let okrag = {}
    if (narzedzie_edycji==ODBICIE) {
        draw_dot(mu,mv)
        draw_dot(-mu,-mv)
        return
    } else if (narzedzie_edycji==EDYCJA_IZOREZYSTANCJI ) {
        okrag = okragIzorezystancji(r)
    } else if (narzedzie_edycji==EDYCJA_IZOREAKTANCJI) {
        okrag = okragIzoreaktancji(reactance)
    } else if (narzedzie_edycji==EDYCJA_IZOKONDUKTANCJI) {
        okrag = okragIzokonduktancji(g)
    } else if (narzedzie_edycji==EDYCJA_IZOSUSCEPTANCJI) {
        okrag = okragIzosusceptancji(b)
    } else if (narzedzie_edycji==EDYCJA_WYDLUZANIA) {
        okrag = {u:0, v:0, radius:radius}
    }
    mouseArc = new Arc(okrag.u, okrag.v, okrag.radius,beginning,ending,clockwise)
    
    if (narzedzie_edycji!=DODAWANIE_PUNKTU && narzedzie_edycji!="" && narzedzie_edycji!=NIE_WYBRANO_NARZEDZIA) {
        DrawGuideArc(mouseArc)
        mouseArcDot(mu,mv)
        drawArc(mouseArc)
    }

    
}
function handleArcDrawingUI(mu, mv) {
    //funkcja odpowiadające za kolejne etapy rysowania łuku
    if (narzedzie_edycji==ODCZYT) {
        drawing_state = CHOOSING_TOOL
        narzedzie_edycji = NIE_WYBRANO_NARZEDZIA;
        if (mouseDown) mouseDown = false;
        return 0;
    }
    if (narzedzie_edycji==DODAWANIE_PUNKTU) {
        drawing_state = NIE_WYBRANO_NARZEDZIA
        if (mouseDown) {
            //Usuń wszystko co było w arrayOfArcs
            shapes = []
            shapes.push(new Dot(mu,mv))
            drawing_state = CHOOSING_TOOL;
            narzedzie_edycji = NIE_WYBRANO_NARZEDZIA;
            selectDot(mu,mv)
            setAllImpedanceVariables(chosen_point_u,chosen_point_v)
            mouseDown = false
        }
    }
    if (drawing_state==CHOOSING_TOOL) {
        if (narzedzie_edycji != NIE_WYBRANO_NARZEDZIA) {//jeśli wciśnięto jakiś przycik który ustawił stan narzędzia
            beginning = get_angle(chosen_point_u,chosen_point_v,narzedzie_edycji,mouseArc.radius)
            if (narzedzie_edycji == ODBICIE) {
                shapes.push(new Dot(-chosen_point_u, -chosen_point_v))
                chosen_point_u =-chosen_point_u
                chosen_point_v = -chosen_point_v
                setAllImpedanceVariables(chosen_point_u,chosen_point_v)
                drawing_state = CHOOSING_TOOL;
                narzedzie_edycji = NIE_WYBRANO_NARZEDZIA
                return
            }
            if (narzedzie_edycji==EDYCJA_IZOREZYSTANCJI || narzedzie_edycji==EDYCJA_IZOKONDUKTANCJI || narzedzie_edycji==EDYCJA_WYDLUZANIA) {
                drawing_state = CHOOSING_DIRECTION
            } else if (narzedzie_edycji==EDYCJA_IZOSUSCEPTANCJI || narzedzie_edycji==EDYCJA_IZOREAKTANCJI){
                drawing_state = CHOOSING_END
            }
        }
        if (mouseDown) mouseDown = false;
    }

    if (drawing_state == CHOOSING_DIRECTION) {
        beginning = get_angle(chosen_point_u,chosen_point_v,narzedzie_edycji,mouseArc.radius)
        ending = get_angle(mu,mv,narzedzie_edycji,mouseArc.radius)
        //fixme: każdy ma słaby punkt zawijania...
        //na pewno działa beginning=0, ending=0, getAngleDirection(beginning,ending)
        if (narzedzie_edycji == EDYCJA_IZOREZYSTANCJI ) {
            clockwise = getAngleDirection(beginning, ending)
        } else if (narzedzie_edycji == EDYCJA_IZOKONDUKTANCJI || narzedzie_edycji == EDYCJA_WYDLUZANIA) {
            clockwise = getAngleDirection(beginning+Math.PI, ending+Math.PI)
        }
        if (mouseDown) {
            drawing_state = CHOOSING_END;
            mouseDown = false;
        }
    }
    if (drawing_state == CHOOSING_END) {
        //UWAGA, dla izoREAktancji nie ma etapu wybierania kierunku
        beginning = get_angle(chosen_point_u,chosen_point_v,narzedzie_edycji, mouseArc.radius)
        //co zrobić jeżeli początek jest zapisany za pomocą kąta a koniec - za pomocą u ?
        ending = get_angle(mu,mv, narzedzie_edycji,mouseArc.radius);
        
        if ((narzedzie_edycji==EDYCJA_IZOREAKTANCJI || narzedzie_edycji==EDYCJA_IZOSUSCEPTANCJI)&& (roundTo(chosen_point_v,4)==0)) {//jeżeli kolejny punkt będzie leżał na osi u, a narzędzie edycji jest takie, że będzie to linia prosta
            beginning = chosen_point_u
            ending = mu
            //fixme: jeśli nie klikam na poziomą linię, koniec jest poza ekranem.
        }
        if (narzedzie_edycji==EDYCJA_IZOREAKTANCJI) {
            clockwise = getAngleDirection(beginning,ending)
        } else if (narzedzie_edycji == EDYCJA_IZOSUSCEPTANCJI) {
            clockwise = getAngleDirection(beginning+Math.PI,ending+Math.PI)
        }
        if (mouseDown) {
            end_dot = mouseArcDot(u,v)
            console.log(!end_dot.centerU.isNull && !end_dot.centerV.isNull)
            if (!end_dot.centerU.isNull && !end_dot.centerV.isNull) {
                shapes.push(mouseArc);
                shapes.push(end_dot)
                drawing_state = CHOOSING_TOOL;
                narzedzie_edycji = NIE_WYBRANO_NARZEDZIA;
                chosen_point_u = shapes[shapes.length-1].centerU
                chosen_point_v = shapes[shapes.length-1].centerV
                setAllImpedanceVariables(chosen_point_u,chosen_point_v)
            }

            mouseDown = false
            
        }
    }
}
