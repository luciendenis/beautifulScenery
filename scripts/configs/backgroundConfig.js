let backgroundConfig = {
  sky:{
    yBottomLimit:window.innerHeight - 350,
    drawingConfig:{
      color:{
        start:"hsla(199,61%,39%,1)",
        end:"hsla(183,28%,68%,1)"
      }
    }
  },
  clouds:{
    count:5,
    row:{
      x:{
        start:30,
        end:window.innerWidth+120,
        random:20
      },
      y:{
        min:window.innerHeight - 350,
        random:20
      }
    },
    cloud:{
      xSpan:{
        min:300,
        random:40
      },
      yTop:{
        min:70,
        random:130
      },
      yBottom:{
        min:0,
        random:0
      }
    },
    drawingConfig:{
      scalePower:2,
      xSubdivisions:[
        {
          xStep:40,
          yRandomTop:100,
          yRandomBottom:20
        },
        {
          xStep:30,
          yRandomTop:30,
          yRandomBottom:2
        }
      ],
      ySubdivision:{
        yStep:30,
        random:{ x:40, y:20 }
      },
      waterColorConfig:{
        backgroundFill:null,
        contourFill:null,
        layers:4,
        endLayers:3,
        subdivisionStep:3,
        scale:{
          start:0.3,
          end:1
        },
        alpha:{
          start:0.9,
          end:0.5
        },
        randomCoords:{
          start:{ x:5, y: 5},
          end:{ x:5, y:5}
        },
        polygon:{
          contour:{
            diameter: { min:60, random:0 },
            pointsCount:12,
            relativeRandomness:0
          },
          filling:{
            diameter: { min:50, random:30 },
            pointsCount:12,
            relativeRandomness:0.3
          }
        },
        color:{
          shadowLimit:{
            path:[{ y:0, x:0.45 },{ y:0.5, x:0.3 },{ y:0.7, x:0 },{ y:1, x:0 }],
            yStep:0.1,
            xRandom:0.05,
            finalRandom:0
          },
          shadow:{
            start: "hsla(195,19%,52%,1)",
            end:"hsla(195,19%,60%,1)",
            random:"hsla(15,5%,4%,0)"
          },
          light:{
            start: "hsla(55,20%,80%,1)",
            end:"hsla(55,20%,87%,1)",
            random:"hsla(5,5%,4%,0)"
          }
        }
      }
    }
  },
  farawayMoutains:{
    count:16,
    row:{
      x:{
        start:30,
        end:window.innerWidth+60,
        random:20
      },
      y:{
        min:window.innerHeight - 350,
        random:0
      }
    },
    mountain:{
      xSpan:{
        min:150,
        random:40
      },
      yTop:{
        min:15,
        random:25
      },
      yBottom:{
        min:0,
        random:-3
      }
    },
    drawingConfig:{
      scalePower:1,
      xSubdivisions:[
        {
          xStep:15,
          yRandomTop:10,
          yRandomBottom:3
        },
        {
          xStep:2,
          yRandomTop:2,
          yRandomBottom:2
        }
      ],
      ySubdivision:{
        yStep:2,
        random:{ x:0.5, y:0.5 }
      },
      waterColorConfig:{
        backgroundFill:"shadow",
        contourFill:"shadow",
        layers:2,
        endLayers:2,
        subdivisionStep:3,
        scale:{
          start:0.3,
          end:1
        },
        alpha:{
          start:0.6,
          end:0.9
        },
        randomCoords:{
          start:{ x:0.5, y: 0.5},
          end:{ x:3, y:3}
        },
        polygon:{
          contour:{
            diameter: { min:6, random:0 },
            pointsCount:5,
            relativeRandomness:1
          },
          filling:{
            diameter: { min:5, random:0 },
            pointsCount:4,
            relativeRandomness:0.5
          }
        },
        color:{
          shadowLimit:{
            path:[{ y:0, x:0.65 },{ y:0.5, x:0.55 },{ y:1, x:0.45 }],
            yStep:0.1,
            xRandom:0.1,
            finalRandom:0
          },
          shadow:{
            start: "hsla(199,26%,45%,1)",
            end:"hsla(199,26%,50%,1)",
            random:"hsla(9,3%,3%,0)"
          },
          light:{
            start: "hsla(192,28%,53%,1)",
            end:"hsla(192,28%,55%,1)",
            random:"hsla(5,4%,4%,0)"
          }
        }
      }
    }
  },
  backgroundPlains:{
    topLeftCoords:{
      x:-10,
      y:window.innerHeight - 350
    },
    bottomRightCoords:{
      x:window.innerWidth + 10,
      y:window.innerHeight - 260
    },
    drawingConfig:{
      subdivision:{
        start:{ x:2, y:2},
        end:{ x:8, y:5}
      },
      random:{
        start:{ x:1, y:1},
        end:{ x:5, y:4 }
      },
      polygon:{
        segments:5,
        relativeRandomness:0.3,
        size:{
          min:3,
          max:8
        }
      },
      waterColorConfig:{
        layers:2,
        endLayers:2,
        subdivisionStep:2,
        scale:{
          start:0.3,
          end:1
        },
        alpha:{
          start:0.8,
          end:0.4
        },
        randomCoords:{
          start:{ x:3, y: 0.5},
          end:{ x:10, y:3}
        },
        color:{
          shadow:{
            start: "hsla(185,22%,41%,1)",
            end:"hsla(195,35%,35%,1)",
            random:"hsla(0,0%,0%,0)"
          },
          light:{
            start: "hsla(145,18%,54%,1)",
            end:"hsla(135,19%,52%,1)",
            random:"hsla(40,10%,0%,0)"
          }
        }
      }
    }
  },
  hills:{
    count:6,
    row:{
      x:{
        start:120,
        end:window.innerWidth+120,
        random:40
      },
      y:{
        min:window.innerHeight - 260,
        random:0
      }
    },
    hill:{
      xSpan:{
        min:350,
        random:100
      },
      yTop:{
        min:60,
        random:60
      },
      yBottom:{
        min:-25,
        random:10
      }
    },
    drawingConfig:{
      scalePower:2,
      xSubdivisions:[
        {
          xStep:30,
          yRandomTop:20,
          yRandomBottom:8
        },
        {
          xStep:5,
          yRandomTop:4,
          yRandomBottom:3
        },
        {
          xStep:3,
          yRandomTop:5,
          yRandomBottom:4
        }
      ],
      ySubdivision:{
        yStep:3,
        random:{ x:1, y:1 }
      },
      waterColorConfig:{
        backgroundFill:"shadow",
        contourFill:"shadow",
        layers:2,
        endLayers:2,
        subdivisionStep:3,
        scale:{
          start:0.3,
          end:1
        },
        alpha:{
          start:0.8,
          end:0.4
        },
        randomCoords:{
          start:{ x:0.5, y: 0.5},
          end:{ x:5, y:5}
        },
        polygon:{
          contour:{
            diameter: { min:8, random:0 },
            pointsCount:5,
            relativeRandomness:1
          },
          filling:{
            diameter: { min:7, random:0 },
            pointsCount:5,
            relativeRandomness:0.2
          }
        },
        color:{
          shadowLimit:{
            path:[{ y:0, x:0.8 },{ y:0.5, x:0.65 },{ y:1, x:0.45 }],
            yStep:0.12,
            xRandom:0.15,
            finalRandom:0.15
          },
          shadow:{
            start: "hsla(198,38%,31%,1)",
            end:"hsla(198,38%,33%,1)",
            random:"hsla(9,3%,3%,0)"
          },
          light:{
            start: "hsla(108,19%,43%,1)",
            end:"hsla(108,19%,47%,1)",
            random:"hsla(15,5%,5%,0)"
          }
        }
      }
    }
  },
  foregroundPlains:{
    topLeftCoords:{
      x:-10,
      y:window.innerHeight - 260
    },
    bottomRightCoords:{
      x:window.innerWidth + 10,
      y:window.innerHeight - 50
    },
    drawingConfig:{
      subdivision:{
        start:{ x:3, y:3},
        end:{ x:25, y:12}
      },
      random:{
        start:{ x:1, y:1},
        end:{ x:15, y:10 }
      },
      polygon:{
        segments:5,
        relativeRandomness:0.3,
        size:{
          min:3,
          max:30
        }
      },
      waterColorConfig:{
        layers:2,
        endLayers:2,
        subdivisionStep:3,
        scale:{
          start:0.3,
          end:1
        },
        alpha:{
          start:0.8,
          end:0.4
        },
        randomCoords:{
          start:{ x:3, y: 0.5},
          end:{ x:20, y:5}
        },
        color:{
          shadow:{
            start: "hsla(198,38%,33%,1)",
            end:"hsla(165,42%,40%,1)",
            random:"hsla(0,0%,0%,0)"
          },
          light:{
            start: "hsla(98,15%,47%,1)",
            end:"hsla(68,55%,52%,1)",
            random:"hsla(0,5%,15%,0)"
          }
        }
      }
    }
  },
  foregroundTrees:{
    spawnConfigIndex:1,
    spawnConfig:{
      xRandom:false,
      spawnCoordsOffset:{ x:0, y:0 },
      spawnCoordsRandomness:{ x:5, y:5 }
    },
    count:40,
    tree:{
      xSpan:{
        min:40,
        random:20
      },
      yTop:{
        min:40,
        random:40
      },
      yBottom:{
        min:-30,
        random:10
      }
    },
    drawingConfig:{
      scalePower:2,
      xSubdivisions:[
        {
          xStep:10,
          yRandomTop:0,
          yRandomBottom:0
        },
        {
          xStep:3,
          yRandomTop:5,
          yRandomBottom:3
        }
      ],
      ySubdivision:{
        yStep:5,
        random:{ x:5, y:5 }
      },
      waterColorConfig:{
        backgroundFill:null,
        contourFill:"shadow",
        layers:2,
        endLayers:2,
        subdivisionStep:3,
        scale:{
          start:0.3,
          end:1
        },
        alpha:{
          start:0.6,
          end:0.9
        },
        randomCoords:{
          start:{ x:0.5, y: 0.5},
          end:{ x:3, y:3}
        },
        polygon:{
          contour:{
            diameter: { min:12, random:0 },
            pointsCount:5,
            relativeRandomness:1
          },
          filling:{
            diameter: { min:8, random:5 },
            pointsCount:5,
            relativeRandomness:0.5
          }
        },
        color:{
          shadowLimit:{
            path:[{ y:0, x:0.9 },{ y:0.5, x:0.7 },{ y:1, x:0.2 }],
            yStep:0.1,
            xRandom:0.1,
            finalRandom:0
          },
          shadow:{
            start: "hsla(125,22%,47%,1)",
            end:"hsla(125,22%,47%,1)",
            random:"hsla(9,3%,3%,0)"
          },
          light:{
            start: "hsla(78,40%,54%,1)",
            end:"hsla(78,40%,54%,1)",
            random:"hsla(8,6%,8%,0)"
          }
        }
      }
    }
  }
};
