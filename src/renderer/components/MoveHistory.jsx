import React from 'react';

const MoveHistory = ({ history }) => {
  return (
    <div className="panel">
      <h2>Move History</h2>
      <div className="move-history">
        {history.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#aaa', padding: '20px' }}>
            No moves yet
          </div>
        ) : (
          history.map((item, index) => (
            <div key={index} className="move-item">
              {Math.floor(index / 2) + 1}. {item.move.san}
              {item.move.captured && ` (captures ${item.move.captured})`}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MoveHistory;
