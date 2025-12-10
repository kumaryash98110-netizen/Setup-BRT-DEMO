// Demo state using localStorage
const BRT = (() => {
  const key = 'brt_demo_v2';
  const init = () => {
    if (localStorage.getItem(key)) return JSON.parse(localStorage.getItem(key));
    const state = {
      investor: { name: 'Demo Investor', email: 'demo@brt.example', credits: 100000 }, // margin balance
      projects: [
        { id: 'DLX-101', name: 'Delhi NCR Commercial Tower', rera: 'RERA-DL-2025-001', tokenPrice: 100, currentPrice: 110 },
        { id: 'GOA-212', name: 'Goa Beach Residences', rera: 'RERA-GA-2025-212', tokenPrice: 150, currentPrice: 140 },
        { id: 'BLR-472', name: 'Bangalore Retail Estate', rera: 'RERA-KA-2024-472', tokenPrice: 50, currentPrice: 52 }
      ],
      portfolio: [], // {projectId, tokens, avgCostPerToken}
      txns: [] // {id, date, projectId, action, tokens, status, amount}
    };
    localStorage.setItem(key, JSON.stringify(state));
    return state;
  };
  const get = () => JSON.parse(localStorage.getItem(key));
  const set = (s) => localStorage.setItem(key, JSON.stringify(s));
  const addTxn = (txn) => {
    const s = get();
    s.txns.unshift({ id: `TXN${Date.now()}`, date: new Date().toISOString(), ...txn });
    set(s);
  };
  const addPosition = (projectId, tokens, amount) => {
    const s = get();
    const pos = s.portfolio.find(p => p.projectId === projectId);
    const avgCost = amount / tokens;
    if (pos) {
      // Recalculate weighted average
      const totalCost = pos.avgCostPerToken * pos.tokens + amount;
      const totalTokens = pos.tokens + tokens;
      pos.tokens = totalTokens;
      pos.avgCostPerToken = Number((totalCost / totalTokens).toFixed(2));
    } else {
      s.portfolio.push({ projectId, tokens, avgCostPerToken: Number(avgCost.toFixed(2)) });
    }
    set(s);
  };
  const profitLoss = () => {
    const s = get();
    let pnl = 0;
    s.portfolio.forEach(pos => {
      const proj = s.projects.find(p => p.id === pos.projectId);
      if (!proj) return;
      pnl += (proj.currentPrice - pos.avgCostPerToken) * pos.tokens;
    });
    return Number(pnl.toFixed(2));
  };
  const marginBalance = () => get().investor.credits; // available demo credits
  return { init, get, set, addTxn, addPosition, profitLoss, marginBalance };
})();
BRT.init();

// Query param helper
function q(name) { return new URLSearchParams(location.search).get(name); }