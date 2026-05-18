function getPeriodDates(period) {
  const now = new Date();
  const endTime = now.getTime();
  let startTime;
  
  switch (period) {
    case 'today':
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      startTime = today.getTime();
      break;
    case 'week':
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - 7);
      startTime = weekStart.getTime();
      break;
    case 'month':
      const monthStart = new Date(now);
      monthStart.setMonth(now.getMonth() - 1);
      startTime = monthStart.getTime();
      break;
    case 'all':
      startTime = 0;
      break;
    default:
      startTime = 0;
  }
  
  return { startTime, endTime };
}

function formatDateTime(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function renderRanking(stats) {
  const rankingList = document.getElementById('rankingList');
  const summary = document.getElementById('summary');
  
  if (stats.length === 0) {
    rankingList.innerHTML = '<div class="empty">该时间段内没有访问记录</div>';
    summary.innerHTML = '';
    return;
  }
  
  const totalVisits = stats.reduce((sum, item) => sum + item.count, 0);
  summary.innerHTML = `
    <div class="summary-item">
      <span class="label">总访问次数:</span>
      <span class="value">${totalVisits}</span>
    </div>
    <div class="summary-item">
      <span class="label">顶级域名数:</span>
      <span class="value">${stats.length}</span>
    </div>
  `;
  
  let html = '';
  stats.forEach((item, index) => {
    const percentage = ((item.count / totalVisits) * 100).toFixed(1);
    const rankClass = index < 3 ? `rank-${index + 1}` : '';
    
    html += `
      <div class="ranking-item ${rankClass}">
        <div class="rank-number">${index + 1}</div>
        <div class="domain-info">
          <div class="domain-name">${item.domain}</div>
          <div class="visit-count">${item.count} 次访问 (${percentage}%)</div>
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${percentage}%"></div>
          </div>
        </div>
      </div>
    `;
  });
  
  rankingList.innerHTML = html;
}

async function queryStats(startTime, endTime) {
  const rankingList = document.getElementById('rankingList');
  rankingList.innerHTML = '<div class="loading">正在查询...</div>';
  
  try {
    const response = await chrome.runtime.sendMessage({
      action: 'getStats',
      startTime: startTime,
      endTime: endTime
    });
    renderRanking(response.stats);
  } catch (error) {
    rankingList.innerHTML = `<div class="error">查询失败: ${error.message}</div>`;
  }
}

function initializeTimeInputs() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  document.getElementById('startTime').value = formatDateTime(todayStart);
  document.getElementById('endTime').value = formatDateTime(now);
}

document.addEventListener('DOMContentLoaded', () => {
  initializeTimeInputs();
  
  document.getElementById('queryBtn').addEventListener('click', () => {
    const startTimeInput = document.getElementById('startTime').value;
    const endTimeInput = document.getElementById('endTime').value;
    
    if (!startTimeInput || !endTimeInput) {
      alert('请选择开始时间和结束时间');
      return;
    }
    
    const startTime = new Date(startTimeInput).getTime();
    const endTime = new Date(endTimeInput).getTime();
    
    if (startTime >= endTime) {
      alert('开始时间必须早于结束时间');
      return;
    }
    
    queryStats(startTime, endTime);
  });
  
  document.querySelectorAll('.quick-buttons button').forEach((button) => {
    button.addEventListener('click', () => {
      const period = button.dataset.period;
      const { startTime, endTime } = getPeriodDates(period);
      
      document.getElementById('startTime').value = formatDateTime(new Date(startTime));
      document.getElementById('endTime').value = formatDateTime(new Date(endTime));
      
      queryStats(startTime, endTime);
    });
  });
});
