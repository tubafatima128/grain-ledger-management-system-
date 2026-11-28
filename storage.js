const KEY = "grainledger_data_v1";

export function defaultData() {
  const day = offset => {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date.toISOString().slice(0, 10);
  };
  const customers = [
    ["c1", "Muhammad Ali", "03001234567", "Permanent", "Faisalabad"],
    ["c2", "Ahmed Traders", "03111234567", "Permanent", "Jaranwala"],
    ["c3", "Bilal Hussain", "03221234567", "Permanent", "Chiniot"],
    ["c4", "Usman Akram", "03331234567", "Permanent", "Samundri"],
    ["c5", "Rehman Store", "03011234568", "Temporary", "Tandlianwala"],
    ["c6", "Kashif Mehmood", "03121234568", "Permanent", "Faisalabad"],
    ["c7", "Hassan Brothers", "03231234568", "Permanent", "Jaranwala"],
    ["c8", "Irfan Ahmad", "03341234568", "Temporary", "Chiniot"],
    ["c9", "New Punjab Traders", "03021234569", "Permanent", "Faisalabad"],
    ["c10", "Sajid Mahmood", "03131234569", "Permanent", "Samundri"],
    ["c11", "Adeel Farm Supplies", "03241234569", "Temporary", "Tandlianwala"],
    ["c12", "Rana Enterprises", "03351234569", "Permanent", "Jaranwala"]
  ].map(([id, name, phone, type, address]) => ({ id, name, phone, type, address, status: "Active" }));
  const grains = [
    { id: "g1", name: "Wheat", rates: [{ rate: 85, effectiveDate: day(-30) }, { rate: 88, effectiveDate: day(-7) }] },
    { id: "g2", name: "Rice", rates: [{ rate: 140, effectiveDate: day(-30) }, { rate: 145, effectiveDate: day(-5) }] },
    { id: "g3", name: "Corn", rates: [{ rate: 72, effectiveDate: day(-30) }, { rate: 75, effectiveDate: day(-3) }] },
    { id: "g4", name: "Barley", rates: [{ rate: 68, effectiveDate: day(-14) }] }
  ];
  const entries = [
    [0,"Grain Given","g1",120,88],[0,"Cash Received",null,null,4500],[1,"Grain Received","g2",80,145],[2,"Grain Given","g1",95,88],
    [3,"Cash Given",null,null,2500],[4,"Grain Given","g3",150,75],[5,"Grain Received","g1",60,88],[6,"Cash Received",null,null,6000],
    [7,"Grain Given","g2",45,145],[8,"Grain Given","g1",110,88],[9,"Cash Received",null,null,3500],[10,"Grain Received","g3",75,75],
    [11,"Grain Given","g4",90,68],[0,"Cash Given",null,null,1800],[1,"Grain Given","g1",70,88],[2,"Cash Received",null,null,2200],
    [3,"Grain Received","g2",35,145],[4,"Grain Given","g1",65,88],[5,"Cash Given",null,null,1200],[6,"Grain Given","g3",100,75],
    [7,"Cash Received",null,null,3000],[8,"Grain Received","g1",40,88],[9,"Grain Given","g2",55,145],[10,"Cash Received",null,null,1700],
    [11,"Grain Given","g1",85,88],[0,"Grain Received","g3",30,75],[2,"Grain Given","g4",50,68]
  ];
  const transactions = entries.map(([customer, type, grainId, quantity, amount], index) => {
    const offset = -((index * 3 + 1) % 14);
    const date = day(offset);
    const grain = grains.find(item => item.id === grainId);
    const rate = grain ? grain.rates[grain.rates.length - 1].rate : null;
    const value = grain ? quantity * rate : amount;
    return { id: `demo_${index + 1}`, customerId: customers[customer].id, type, date, note: "Sample demonstration entry", createdAt: new Date(`${date}T${String(9 + index % 9).padStart(2,"0")}:15:00`).getTime(), ...(grain ? { grainId, quantity, rate, value } : { amount, value }) };
  });
  return { customers, grains, transactions, audit: [{ id: "demo_a1", action: "Demo data loaded", details: "Fictional sample records for presentation", date: new Date().toISOString() }] };
}

export function loadData() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : defaultData();
  } catch {
    return defaultData();
  }
}

export function saveData(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function resetData() {
  const data = defaultData();
  saveData(data);
  return data;
}

export function makeId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2, 7)}`;
}
