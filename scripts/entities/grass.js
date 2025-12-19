class GrassLeaf {
  constructor(coords, baseWidth, length, baseOrientation, stiffness, gradient, decorations) {
    this.coords = coords;
    this.baseWidth = Math.max(baseWidth, 0.1);
    this.length = Math.max(length,1);
    this.baseOrientation = baseOrientation;
    this.orientation = baseOrientation; // from PI to 2*PI
    this.orientationSpeed = 0;
    this.stiffness = Math.max(Math.min(stiffness,5),0.01)*baseWidth/Math.max(length,1); // how quick it will return to base orientation
    this.bendingRelativePosition = 0;   // 0 means at the base, 1 at the top
    this.bendingStrength = 0; // 0 means no bending, 1 means bending 1 length
    this.bendingRelativePosition = 0.3;
    this.gradient = gradient;
    this.decorations = CreateLeafDecorations(decorations, this.length, this.baseWidth);
  }
  update(){
    this.orientationSpeed -= this.stiffness* (this.orientation - this.baseOrientation)/1.5708;
    let frictionFactor = 1.5 * Math.pow(this.orientationSpeed, 2);
    this.orientationSpeed += (windManager.getWindAtCoords(this.coords)*(1 - Math.abs(4.7124 - this.orientation)/1.5708))/1000;
    this.orientationSpeed += this.orientationSpeed > 0 ? -frictionFactor : frictionFactor;
    this.orientation += this.orientationSpeed;
    this.bendingStrength = .5 * Math.abs(4.7124 - this.orientation)/1.5708;
    this.bendingRelativePosition = .8 - .8*this.bendingStrength;
  }
  draw(context){
    let b1 = new PolarCoords(this.baseWidth/2, 3.1416).cartesianFromCoords(this.coords);
    let b2 = new PolarCoords(this.baseWidth/2, 0).cartesianFromCoords(this.coords);
    let t = new PolarCoords(this.length, this.orientation).cartesianFromCoords(this.coords);
    let bendingOrientation = this.orientation > 4.7124 ? this.orientation - 1.5708 : this.orientation + 1.5708;
    let cp1 = new PolarCoords(this.length*this.bendingStrength, bendingOrientation).cartesianFromCoords(b1.getIntermediateCoords(t, this.bendingRelativePosition));
    let cp2 = new PolarCoords(this.length*this.bendingStrength, bendingOrientation).cartesianFromCoords(b2.getIntermediateCoords(t, this.bendingRelativePosition));

    if(this.gradient.length == 1){
      context.fillStyle = this.gradient[0].color;
    }
    else{
      const gradient = context.createLinearGradient(this.coords.x, this.coords.y, t.x, t.y);
      this.gradient.forEach((stop) => {
        gradient.addColorStop(stop.position, stop.color);
      });
      context.fillStyle = gradient;
    }

    context.beginPath();
    context.moveTo(b1.x, b1.y);
    context.quadraticCurveTo(cp1.x, cp1.y, t.x, t.y);
    context.quadraticCurveTo(cp2.x, cp2.y, b2.x, b2.y);
    context.fill();

    this.decorations.forEach((decoration) => {
      let childStartCoordsAndOrientation = LeafDecoration.GetStartCoordsAndOrientationForChildDecoration(
        this.coords, this.orientation, b1, b2, t, null, null, cp1, cp2, decoration);
      decoration.draw(context, childStartCoordsAndOrientation.startCoords, childStartCoordsAndOrientation.orientation);
    });
  }
}

class LeafDecoration {
  constructor(relativePosition, relativeAngle, startCoordsOffset, length, startWidth, endWidth, rounded, bendingStrength, bendingRelativePosition, bendingMirror, gradient, windAffected, stiffness, childrenDecoration) {
    this.relativePosition = relativePosition; // relative position on the parent
    this.relativeAngle = relativeAngle; // relative angle to the parent, can be null
    this.baseRelativeAngle = relativeAngle; // relative angle to the parent, can be null
    this.startCoordsOffset = startCoordsOffset; // can be null
    this.length = length; // can be null
    this.startWidth = startWidth;
    this.endWidth = endWidth; // can be null
    this.rounded = rounded; // if true, both ends will be rounded
    this.bendingStrength = bendingStrength; // can be null
    this.bendingRelativePosition = bendingRelativePosition; // can be null
    this.bendingMirror = bendingMirror;
    this.gradient = gradient;
    this.childrenDecoration = CreateLeafDecorations(childrenDecoration, this.length, this.startWidth);
    this.windAffected = windAffected; // if true angle will be affected by wind in addition to parent angle
    this.orientationSpeed = 0;
    this.stiffness = Math.max(Math.min(stiffness,5),0.01)*startWidth/Math.max(length,1); // how quick it will return to base orientation
  }
  update(startCoords, orientation){
    if(this.windAffected){
      this.orientationSpeed -= this.stiffness* (this.relativeAngle - this.baseRelativeAngle);
      let frictionFactor = 1.5 * Math.pow(this.orientationSpeed, 2);
      this.orientationSpeed += -(windManager.getWindAtCoords(startCoords)*(1 - Math.abs(4.7124 - (this.relativeAngle + orientation))/1.5708))/1000;
      this.orientationSpeed += this.orientationSpeed > 0 ? -frictionFactor : frictionFactor;
      this.relativeAngle += this.orientationSpeed;
    }
  }
  draw(context, startCoords, orientation){
    this.update(startCoords, orientation);
    // adjusting start coords and orientation given by the parent
    if(this.startCoordsOffset != null) startCoords = startCoords.add(this.startCoordsOffset);
    if(this.relativeAngle != null) orientation = orientation + this.relativeAngle;

    if(this.length == null || this.length == 0){  // draw as a circle, startWidth is the diameter
      // defining color
      if(this.gradient.length == 1) context.fillStyle = this.gradient[0].color;
      else{
        const gradient = context.createRadialGradient(startCoords.x, startCoords.y, 0, startCoords.x, startCoords.y, this.startWidth/2);
        this.gradient.forEach((stop) => { gradient.addColorStop(stop.position, stop.color); });
        context.fillStyle = gradient;
      }
      // drawing shape
      context.beginPath();
      context.arc(startCoords.x, startCoords.y, this.startWidth/2, 0, 2*Math.PI);
      context.fill();
      // drawing children
      this.childrenDecoration.forEach((decoration) => {
        decoration.draw(context, startCoords, orientation);
      });
    }
    else{ // draw as a polygon
      let endCoords = new PolarCoords(this.length, orientation).cartesianFromCoords(startCoords);
      // defining color
      if(this.gradient.length == 1) context.fillStyle = this.gradient[0].color;
      else{
        const gradient = context.createLinearGradient(startCoords.x, startCoords.y, endCoords.x, endCoords.y);
        this.gradient.forEach((stop) => { gradient.addColorStop(stop.position, stop.color); });
        context.fillStyle = gradient;
      }
      let b1 = new PolarCoords(this.startWidth/2, orientation - 1.5708).cartesianFromCoords(startCoords);
      let b2 = new PolarCoords(this.startWidth/2, orientation + 1.5708).cartesianFromCoords(startCoords);
      let t1 = this.endWidth == null ? endCoords.clone() : new PolarCoords(this.endWidth/2, orientation - 1.5708).cartesianFromCoords(endCoords);
      let t2 = this.endWidth == null ? endCoords.clone() : new PolarCoords(this.endWidth/2, orientation + 1.5708).cartesianFromCoords(endCoords);
      // drawing rounded ends if rounded
      if(this.rounded){
        context.beginPath();
        context.arc(startCoords.x, startCoords.y, this.startWidth/2, 0, 2*Math.PI);
        if(this.endWidth != null && this.endWidth > 0) context.arc(endCoords.x, endCoords.y, this.endWidth/2, 0, 2*Math.PI);
        context.fill();
      }
      if(this.bendingStrength == null || this.bendingStrength == 0){  // with only straight lines
        context.beginPath();
        context.moveTo(b1.x, b1.y);
        if(this.endWidth == null) context.lineTo(endCoords.x, endCoords.y);
        else{
          context.lineTo(t1.x, t1.y);
          context.lineTo(t2.x, t2.y);
        }
        context.lineTo(b2.x, b2.y);
        context.closePath();
        context.fill();
        // drawing children
        this.childrenDecoration.forEach((decoration) => {
          let childStartCoordsAndOrientation = LeafDecoration.GetStartCoordsAndOrientationForChildDecoration(
            startCoords, orientation, b1, b2, endCoords, t1, t2, null, null, decoration);
          decoration.draw(context, childStartCoordsAndOrientation.startCoords, childStartCoordsAndOrientation.orientation);
        });
      }
      else{ // with bended lines
        let bendingStrength = this.bendingStrength;
        if(this.windAffected && !this.bendingMirror){
          bendingStrength = this.bendingStrength * Math.min(1,Math.max(-1,(this.relativeAngle/this.baseRelativeAngle)));
        }
        let cp1 = new PolarCoords(this.length*bendingStrength, orientation - 1.5708).cartesianFromCoords(b1.getIntermediateCoords(endCoords, this.bendingRelativePosition));
        let cp2 = new PolarCoords(this.length*bendingStrength, orientation + (this.bendingMirror ? 1.5708 : -1.5708)).cartesianFromCoords(b2.getIntermediateCoords(endCoords, this.bendingRelativePosition));
        context.beginPath();
        context.moveTo(b1.x, b1.y);
        if(this.endWidth == null) context.quadraticCurveTo(cp1.x, cp1.y, endCoords.x, endCoords.y);
        else{
          context.quadraticCurveTo(cp1.x, cp1.y, t1.x, t1.y);
          context.lineTo(t2.x, t2.y);
        }
        context.quadraticCurveTo(cp2.x, cp2.y, b2.x, b2.y);
        context.closePath();
        context.fill();
        // drawing children
        this.childrenDecoration.forEach((decoration) => {
          let childStartCoordsAndOrientation = LeafDecoration.GetStartCoordsAndOrientationForChildDecoration(
            startCoords, orientation, b1, b2, endCoords, t1, t2, cp1, cp2, decoration);
          decoration.draw(context, childStartCoordsAndOrientation.startCoords, childStartCoordsAndOrientation.orientation);
        });
      }
    }
  }
  static GetStartCoordsAndOrientationForChildDecoration(
      startCoords,
      orientation,
      b1Coords,
      b2Coords,
      endCoords,
      t1Coords, // can be null
      t2Coords, // can be null
      cp1Coords,  // can be null
      cp2Coords,  // can be null
      childDecoration
    ){
      if(t1Coords == null) t1Coords = endCoords.clone();
      if(t2Coords == null) t2Coords = endCoords.clone();

      let childStartCoords;
      let childOrientation;

      if(cp1Coords == null || cp2Coords == null){ // straight parent
        childOrientation = orientation;
        if(childDecoration.relativeAngle == null) childStartCoords = startCoords.getIntermediateCoords(endCoords, childDecoration.relativePosition);
        else if(childDecoration.relativeAngle < 0) childStartCoords = b1Coords.getIntermediateCoords(t1Coords, childDecoration.relativePosition);
        else childStartCoords = b2Coords.getIntermediateCoords(t2Coords, childDecoration.relativePosition);
      }
      else{ // bended parent
        if(childDecoration.relativeAngle == null){
          childStartCoords = Coordinates.getQuadraticCoords(startCoords, cp1Coords.getIntermediateCoords(cp2Coords, .5), endCoords, childDecoration.relativePosition);
          childOrientation = orientation;
        }
        else if(childDecoration.relativeAngle < 0){
          childStartCoords = Coordinates.getQuadraticCoords(b1Coords, cp1Coords, t1Coords, childDecoration.relativePosition);
          childOrientation = Coordinates.getQuadraticAngle(b1Coords, cp1Coords, t1Coords, childDecoration.relativePosition);
        }
        else{
          childStartCoords = Coordinates.getQuadraticCoords(b2Coords, cp2Coords, t2Coords, childDecoration.relativePosition);
          childOrientation = Coordinates.getQuadraticAngle(b2Coords, cp2Coords, t2Coords, childDecoration.relativePosition);
        }
      }
      childOrientation += childDecoration.relativeAngle == null ? 0 : 1.5708;
      return { startCoords:childStartCoords, orientation:childOrientation }
  }
}

function CreateLeaves(leavesArray, pointArray, config){
  let spawnArray = new SpawnHelper(pointArray, config.spawnConfig.xRandom, config.spawnConfig.spawnCoordsOffset, config.spawnConfig.spawnCoordsRandomness).giveSpawnCoordsArray(config.count);
  spawnArray.forEach((spawn) => {
    let width = Randomizer.Simple(config.width);
    let length = Randomizer.Simple(config.length);
    let orientation = Randomizer.Simple(config.orientation);
    let gradient = HslaGradient.randomizeGradient(config.gradient, config.colorRange);
    leavesArray.push(new GrassLeaf(
      spawn.clone(),
      width,
      length,
      orientation,
      config.stiffness,
      gradient,
      []
    ));
  });
}

function CreateTuftLeaves(leavesArray, config, coords){
  for(let i = 0; i <= config.leavesCount; i++){
    let scale = 1 - Math.pow((config.leavesCount*.5 - i)/(config.leavesCount*.5),2);
    let x = coords.x - config.span*.5 + i*config.span/config.leavesCount;
    let width = Randomizer.Scaled(config.width, scale);
    let length = Randomizer.Scaled(config.length, scale);
    let orientation = Randomizer.Scaled(config.orientation, i/config.leavesCount);
    let gradient = HslaGradient.randomizeGradient(config.gradient, config.colorRange);
    leavesArray.push(new GrassLeaf(
      new Coordinates(x, coords.y),
      width,
      length,
      orientation,
      config.stiffness,
      gradient,
      []
    ));
  }
  if(config.withDecorations != undefined && config.withDecorations != null){
    config.withDecorations.forEach((decorationConfig) => {
      let count = decorationConfig.count.min + Math.round(Math.random()*decorationConfig.count.random);
      for(let i = 0; i < count; i++){
        let decorationX = coords.x - decorationConfig.span*.5 + decorationConfig.span*Math.random();
        let decorationWidth = decorationConfig.width.min + Math.random()*decorationConfig.width.random;
        let decorationLength = decorationConfig.length.min + Math.random()*decorationConfig.length.random;
        let decorationOrientation = decorationConfig.orientation.min + Math.random()*decorationConfig.orientation.random;
        let decorationGradient = HslaGradient.randomizeGradient(config.gradient, config.colorRange);
        leavesArray.push(new GrassLeaf(
          new Coordinates(decorationX, coords.y),
          decorationWidth,
          decorationLength,
          decorationOrientation,
          decorationConfig.stiffness,
          decorationGradient,
          decorationConfig.names
        ));
      }
    });
  }
}

function CreateLeafDecorations(namesArray, parentLength, parentWidth){
  let decorationsArray = [];
  namesArray.forEach((name) => {
    let template = foregroundDecorationTemplates.find(dt => dt.name == name);
    if(template != undefined && template != null){
      let config = template.config;
      for(let i = 0; i < config.count; i++){
        let scale = i / config.count;
        let relativePosition = Randomizer.Scaled(config.relativePosition, scale);
        let relativeAngle = Randomizer.Scaled(config.relativeAngle, scale);
        let startCoordsOffset = config.startCoordsOffset == null ? null
          : new Coordinates(
            Randomizer.Simple(config.startCoordsOffset.x),
            Randomizer.Simple(config.startCoordsOffset.y)
          );
        let length = Randomizer.Scaled(config.relativeLength, scale);
        if(length != null) length *= parentLength;
        let startWidth = Randomizer.Scaled(config.relativeStartWidth, scale);
        if(startWidth != null) startWidth *= parentWidth;
        let endWidth = Randomizer.Scaled(config.relativeEndWidth, scale);
        if(endWidth != null) endWidth *= parentWidth;
        let bendingStrength = Randomizer.Scaled(config.bendingStrength, scale);
        let bendingRelativePosition = Randomizer.Scaled(config.bendingRelativePosition, scale);
        let stiffness = Randomizer.Scaled(config.stiffness, scale);
        let gradient = HslaGradient.randomizeGradient(config.gradient, config.colorRange);
        decorationsArray.push(new LeafDecoration(
          relativePosition,
          config.symmetry == "alternate" && i%2 == 1 ? -relativeAngle : relativeAngle,
          startCoordsOffset,
          length,
          startWidth,
          endWidth,
          config.rounded,
          bendingStrength != null && config.symmetry == "alternate" && i%2 == 1 ? -bendingStrength : bendingStrength,
          bendingRelativePosition,
          config.bendingMirror,
          gradient,
          config.windAffected,
          stiffness,
          config.childrenDecoration
        ));
        if(config.symmetry == "strict"){
          decorationsArray.push(new LeafDecoration(
            relativePosition,
            relativeAngle == null ? null : -relativeAngle,
            startCoordsOffset.clone(),
            length,
            startWidth,
            endWidth,
            config.rounded,
            bendingStrength == null ? null : -bendingStrength,
            bendingRelativePosition,
            config.bendingMirror,
            gradient,
            config.windAffected,
            stiffness,
            config.childrenDecoration
          ));
        }
        else if(config.symmetry == "randomized"){
          decorationsArray.push(new LeafDecoration(
            Randomizer.Scaled(config.relativePosition, scale),
            relativeAngle == null ? null : -Randomizer.Scaled(config.relativeAngle, scale),
            startCoordsOffset == null ? null : new Coordinates(Randomizer.Simple(config.startCoordsOffset.x),Randomizer.Simple(config.startCoordsOffset.y)),
            length == null ? null : Randomizer.Scaled(config.relativeLength, scale)*parentLength,
            startWidth == null ? null : Randomizer.Scaled(config.relativeStartWidth, scale)*parentWidth,
            endWidth == null ? null : Randomizer.Scaled(config.relativeEndWidth, scale)*parentWidth,
            config.rounded,
            bendingStrength == null ? null : -Randomizer.Scaled(config.bendingStrength, scale),
            bendingRelativePosition == null ? null : Randomizer.Scaled(config.bendingRelativePosition, scale),
            config.bendingMirror,
            gradient,
            config.windAffected,
            Randomizer.Scaled(config.stiffness, scale),
            config.childrenDecoration
          ));
        }
      }
    }
  });
  return decorationsArray;
}
