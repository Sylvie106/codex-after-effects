// Open the generated Signal Path composition, then run this read-only check.
(function () {
    var c = app.project && app.project.activeItem;
    if (!(c instanceof CompItem) || !/^Signal Path( [0-9]+)?$/.test(c.name)) {
        throw new Error("Open a Signal Path composition first.");
    }
    function check(ok, message) {
        if (!ok) throw new Error(message);
    }
    check(c.width === 1280 && c.height === 720, "Unexpected frame size");
    check(c.frameRate === 30 && Math.round(c.duration * c.frameRate) === 120, "Timing changed");
    check(c.numLayers === 14 && c.markerProperty.numKeys === 3, "Layer or marker count changed");
    var prop = c.layer("Playhead").property("ADBE Transform Group").property("ADBE Position");
    var arrivals = [12, 54, 96], targets = [224, 640, 1056], previous = 224;
    for (var i = 0; i < 120; i++) {
        var p = prop.valueAtTime(i / c.frameRate, false);
        check(isFinite(p[0]) && isFinite(p[1]), "Non-finite coordinate at frame " + i);
        check(p[0] >= previous - 0.01 && p[0] <= 1056.01, "Unexpected horizontal motion at " + i);
        check(Math.abs(p[1] - 390) < 0.01, "Vertical drift at frame " + i);
        previous = p[0];
    }
    for (var j = 0; j < arrivals.length; j++) {
        check(Math.round(c.markerProperty.keyTime(j + 1) * c.frameRate) === arrivals[j], "Marker drift");
        for (var f = arrivals[j]; f <= arrivals[j] + 12; f++) {
            var x = prop.valueAtTime(f / c.frameRate, false)[0];
            check(Math.abs(x - targets[j]) < 0.01, "Missed hold at frame " + f);
        }
    }
    alert("Signal Path passed all 120 frames and three hold checks.");
})();
