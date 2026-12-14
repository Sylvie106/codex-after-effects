// File > Scripts > Run Script File. Adds one composition to the open project.
(function () {
    var fps = 30, frames = 120, width = 1280, height = 720;
    var cues = [
        {frame: 12, x: 224, label: "01    CAPTURE"},
        {frame: 54, x: 640, label: "02    TRACE"},
        {frame: 96, x: 1056, label: "03    REPLAY"}
    ];
    var paper = [0.91, 0.96, 0.96], teal = [0.29, 0.89, 0.77];
    var slate = [0.31, 0.42, 0.47], amber = [1, 0.67, 0.32];
    var comp;

    function at(frame) { return frame / fps; }
    function tr(layer, key) {
        return layer.property("ADBE Transform Group").property("ADBE " + key);
    }
    function key(prop, frame, value) {
        prop.setValueAtTime(at(frame), value);
    }
    function shape(name, x, y, w, h, color, ellipse, hollow) {
        var layer = comp.layers.addShape();
        layer.name = name;
        var group = layer.property("ADBE Root Vectors Group");
        var kind = ellipse ? "Ellipse" : "Rect";
        var path = group.addProperty("ADBE Vector Shape - " + kind);
        path.property("ADBE Vector " + kind + " Size").setValue([w, h]);
        // Finish the path before adding a sibling to the indexed group.
        var style = hollow ? "Stroke" : "Fill";
        var paint = group.addProperty("ADBE Vector Graphic - " + style);
        paint.property("ADBE Vector " + style + " Color").setValue(color);
        if (hollow) paint.property("ADBE Vector Stroke Width").setValue(3);
        tr(layer, "Position").setValue([x, y]);
        return layer;
    }
    function centered(label, x, y, size, color) {
        var layer = comp.layers.addText(label);
        var source = layer.property("ADBE Text Properties").property("ADBE Text Document");
        var doc = source.value;
        doc.resetCharStyle();
        doc.fontSize = size;
        doc.applyFill = true;
        doc.fillColor = color;
        doc.applyStroke = false;
        doc.justification = ParagraphJustification.CENTER_JUSTIFY;
        source.setValue(doc);
        var box = layer.sourceRectAtTime(0, false);
        tr(layer, "Anchor Point").setValue([box.left + box.width / 2, box.top + box.height / 2]);
        tr(layer, "Position").setValue([x, y]);
        return layer;
    }
    function station(cue, y) {
        shape("Stop " + cue.frame, cue.x, y, 46, 46, slate, true, true);
        var label = centered(cue.label, cue.x, y + 100, 22, paper);
        key(tr(label, "Opacity"), cue.frame - 6, 38);
        key(tr(label, "Opacity"), cue.frame, 100);
        var halo = shape("Pulse " + cue.frame, cue.x, y, 56, 56, amber, true, true);
        halo.inPoint = at(cue.frame);
        halo.outPoint = at(cue.frame + 19);
        key(tr(halo, "Scale"), cue.frame, [100, 100]);
        key(tr(halo, "Scale"), cue.frame + 18, [245, 245]);
        key(tr(halo, "Opacity"), cue.frame, 100);
        key(tr(halo, "Opacity"), cue.frame + 18, 0);
        comp.markerProperty.setValueAtTime(at(cue.frame), new MarkerValue(cue.label));
    }
    function travel(dot, y) {
        var pos = tr(dot, "Position"), i;
        for (i = 0; i < cues.length; i++) {
            key(pos, cues[i].frame, [cues[i].x, y]);
            key(pos, cues[i].frame + 12, [cues[i].x, y]);
        }
        // Each arrival holds until the departure key. Ease only the moving spans.
        var zero = pos.propertyValueType === PropertyValueType.ThreeD_SPATIAL ? [0, 0, 0] : [0, 0];
        var hold = KeyframeInterpolationType.HOLD, ease = KeyframeInterpolationType.BEZIER;
        for (i = 1; i <= pos.numKeys; i++) {
            pos.setSpatialAutoBezierAtKey(i, false);
            pos.setSpatialTangentsAtKey(i, zero, zero);
            pos.setTemporalEaseAtKey(i, [new KeyframeEase(0, 55)], [new KeyframeEase(0, 55)]);
            pos.setInterpolationTypeAtKey(i, i % 2 ? ease : hold, i % 2 ? hold : ease);
        }
        for (i = 0; i < cues.length; i++) {
            var point = pos.valueAtTime(at(cues[i].frame), false);
            if (Math.abs(point[0] - cues[i].x) > 0.01 || Math.abs(point[1] - y) > 0.01) {
                throw new Error("Missed the marker at frame " + cues[i].frame);
            }
        }
    }
    if (!app.project) throw new Error("Open a project before running this script.");
    app.beginUndoGroup("Build Signal Path");
    try {
        var name = "Signal Path", suffix = 1, taken = {}, i;
        for (i = 1; i <= app.project.numItems; i++) taken[app.project.item(i).name] = true;
        while (taken[name]) name = "Signal Path " + (++suffix);
        comp = app.project.items.addComp(name, width, height, 1, at(frames), fps);
        shape("Background", 640, 360, width, height, [0.035, 0.085, 0.12], false, false);
        centered("M O T I O N    S T U D Y     /     0 1", 640, 112, 18, teal);
        centered("Signal Path", 640, 208, 76, paper);
        shape("Track", 640, 390, 832, 2, slate, false, false);
        for (i = 0; i < cues.length; i++) station(cues[i], 390);
        var dot = shape("Playhead", cues[0].x, 390, 30, 30, teal, true, false);
        travel(dot, 390);
        comp.time = at(cues[1].frame + 4);
        comp.openInViewer();
    } finally {
        app.endUndoGroup();
    }
})();
