function getDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch (e) {
    return null;
  }
}

function getTopLevelDomain(hostname) {
  if (!hostname) return '其他';
  
  const parts = hostname.split('.');
  
  if (parts.length <= 2) {
    return hostname;
  }
  
  const secondLevel = parts[parts.length - 2];
  const tld = parts[parts.length - 1];
  
  const countryTLDs = ['cn', 'jp', 'kr', 'uk', 'au', 'ca', 'de', 'fr', 'it', 'es', 'ru', 'br', 'in'];
  if (countryTLDs.includes(tld) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  
  return `${secondLevel}.${tld}`;
}

async function getHistoryStats(startTime, endTime) {
  return new Promise((resolve) => {
    chrome.history.search(
      {
        text: '',
        startTime: startTime,
        endTime: endTime,
        maxResults: 1000000
      },
      (historyItems) => {
        const domainStats = {};
        
        historyItems.forEach((item) => {
          const domain = getDomain(item.url);
          if (domain) {
            const tld = getTopLevelDomain(domain);
            if (!domainStats[tld]) {
              domainStats[tld] = { count: 0, domains: {} };
            }
            domainStats[tld].count++;
            
            if (!domainStats[tld].domains[domain]) {
              domainStats[tld].domains[domain] = 0;
            }
            domainStats[tld].domains[domain]++;
          }
        });
        
        const sortedDomains = Object.entries(domainStats)
          .map(([domain, data]) => ({
            domain,
            count: data.count,
            subDomains: data.domains
          }))
          .sort((a, b) => b.count - a.count);
        
        resolve(sortedDomains);
      }
    );
  });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getStats') {
    getHistoryStats(request.startTime, request.endTime).then((stats) => {
      sendResponse({ stats });
    });
    return true;
  }
});
