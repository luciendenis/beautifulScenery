var dpr = window.devicePixelRatio || 1;
const bgCanvas = document.getElementById("background");
const bgContext = bgCanvas.getContext("2d");
bgCanvas.width = window.innerWidth*dpr;
bgCanvas.height = window.innerHeight*dpr;
bgContext.scale(dpr,dpr);
const fgCanvas = document.getElementById("foreground");
const fgContext = fgCanvas.getContext("2d");
fgCanvas.width = window.innerWidth*dpr;
fgCanvas.height = window.innerHeight*dpr;
fgContext.scale(dpr,dpr);

var background = new Background();
var windManager = new WindManager(foregroundConfig.wind);
var grassRows = [];
var animatedLeavesArray = [];
let renderTimeSampleSize = 30;
var averageRenderTime = 1;


function Init(){
  // Initiating random spawn configs
  let spawnConfigs = [];
  foregroundConfig.spawnConfigs.forEach((spawnConfig) => {
    spawnConfigs.push(SpawnHelper.getRandomizedPointsArray(spawnConfig.pointsArray, spawnConfig.xSubdivisions));
  });
  background.init(backgroundConfig, spawnConfigs);
  background.draw(bgContext);
  foregroundConfig.grassRows.forEach((row) => {
    let grassRow = new GrassRow();
    if(row.filling != null) grassRow.createFilling(row.filling, spawnConfigs[row.spawnConfigIndex]);
    row.tufts.forEach((tuftConfig) => {
      let spawnArray = new SpawnHelper(spawnConfigs[row.spawnConfigIndex], tuftConfig.spawnConfig.xRandom, tuftConfig.spawnConfig.spawnCoordsOffset, tuftConfig.spawnConfig.spawnCoordsRandomness).giveSpawnCoordsArray(tuftConfig.count);
      spawnArray.forEach((spawn) => {
        CreateTuftLeaves(tuftConfig.animated ? grassRow.animatedLeavesArray : grassRow.staticLeavesArray, tuftConfig, spawn.clone());
      });
    });
    row.leaves.forEach((leafConfig) => {
      CreateLeaves(leafConfig.animated ? grassRow.animatedLeavesArray : grassRow.staticLeavesArray, spawnConfigs[row.spawnConfigIndex], leafConfig);
    });
    grassRows.push(grassRow);
  });

  // init wind before drawing static leaves
  windManager.init();

  // drawing static leaves
  grassRows.forEach((row) => {
    row.staticLeavesArray.forEach((leaf) => {
      // First let the wind bend the static leaves for a few frames
      for(let i = 0; i < 20; i++) leaf.update();
      leaf.draw(bgContext);
    });
  });

  Animate();
}

function Animate(){
  var t0 = performance.now();
  fgContext.clearRect(0,0,9999,9999);
  grassRows.forEach((row) => {
    row.drawAnimated(fgContext);
  });
  windManager.update();
  var t1 = performance.now();
  var t = t1 - t0;
  averageRenderTime = (averageRenderTime*(renderTimeSampleSize-1)+t)/renderTimeSampleSize;
  document.getElementById("foregroundRenderTime").innerText = "Foreground render time : " + Math.round(averageRenderTime*100)/100.00 + " ms (" + Math.floor(1000/Math.max(1,averageRenderTime)) + "fps)";
  requestAnimationFrame(Animate);
}


Init();



window.addEventListener('keyup',
  function(e){
    e.preventDefault();
    e.stopPropagation();
    if(e.keyCode == 38){  // arrow up
      windManager.strongerWind();
    }
    if(e.keyCode == 40){  // arrow down
      windManager.weakerWind();
    }
    if(e.keyCode == 16){  // shift
      windManager.changeDirection();
    }
  }
);
