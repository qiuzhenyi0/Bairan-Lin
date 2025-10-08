// src/components/CanvasEditor.jsx

import React, { useRef, useState } from 'react';
import { Stage, Layer, Line } from 'react-konva';

function CanvasEditor({ width = 800, height = 600 }) {
  const [lines, setLines] = useState([]);
  const isDrawing = useRef(false);
  const stageRef = useRef(null);

  const handleMouseDown = (e) => {
    isDrawing.current = true;
    const pos = e.target.getStage().getPointerPosition();
    setLines([...lines, { points: [pos.x, pos.y], color: 'black', width: 5 }]);
  };

  const handleMouseMove = (e) => {
    if (!isDrawing.current) return;
    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    let lastLine = lines[lines.length - 1];
    
    // add point
    lastLine.points = lastLine.points.concat([point.x, point.y]);
    
    // replace last
    lines.splice(lines.length - 1, 1, lastLine);
    setLines([...lines]);
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
  };

  const clearCanvas = () => {
    setLines([]);
  };

  /**
   * 核心功能：將畫布內容儲存為 Blob
   * @returns {Promise<Blob | null>} 畫布的 Blob 資料
   */
  const getCanvasBlob = () => {
    if (!stageRef.current) return Promise.resolve(null);
    
    // 使用 Konva 的 getStage().toBlob() 方法
    return new Promise(resolve => {
      // toBlob 僅在 HTMLCanvasElement 上可用，但 Konva 的 Stage.toDataURL() 可以用。
      // 為了取得 Blob，我們使用 Stage.toDataURL() 轉成 Base64，再轉成 Blob。
      const dataURL = stageRef.current.toDataURL({ 
        mimeType: 'image/png', 
        quality: 1 
      });

      // ⚠️ 實際專案中，你會需要一個 Base64 轉 Blob 的 helper function
      fetch(dataURL)
        .then(res => res.blob())
        .then(resolve)
        .catch(() => resolve(null));
    });
  };

  // 將核心方法暴露給父元件
  React.useImperativeHandle(null, () => ({
    getCanvasBlob,
    clearCanvas,
  }), [lines]);

  return (
    <div>
      <Stage
        width={width}
        height={height}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        ref={stageRef}
        style={{ border: '1px solid #ccc', backgroundColor: 'white' }}
      >
        <Layer>
          {lines.map((line, i) => (
            <Line
              key={i}
              points={line.points}
              stroke={line.color}
              strokeWidth={line.width}
              tension={0.5}
              lineCap="round"
              globalCompositeOperation={
                line.tool === 'eraser' ? 'destination-out' : 'source-over'
              }
            />
          ))}
        </Layer>
      </Stage>
      <button onClick={clearCanvas}>清除畫布</button>
      {/* 筆刷、橡皮擦等控制項應放在這裡或外部 */}
    </div>
  );
}

export default React.forwardRef(CanvasEditor);
