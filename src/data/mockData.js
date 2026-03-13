// Mock Data Generators bridging the old schema with the new multi-txn schema requirements

export const MOCK_USER_ID = '2045';

// Some realistic coordinates mapping to the locations
export const LOCATIONS_DB = {
  'Mumbai': { country: 'India', state: 'Maharashtra', lat: 19.0760, lon: 72.8777 },
  'Pune': { country: 'India', state: 'Maharashtra', lat: 18.5204, lon: 73.8567 },
  'Dubai': { country: 'UAE', state: '', lat: 25.2048, lon: 55.2708 },
  'New York': { country: 'US', state: 'NY', lat: 40.7128, lon: -74.0060 },
  'London': { country: 'UK', state: '', lat: 51.5074, lon: -0.1278 },
  'Singapore': { country: 'SG', state: '', lat: 1.3521, lon: 103.8198 },
  'Tokyo': { country: 'JP', state: '', lat: 35.6762, lon: 139.6503 }
};

const CITIES = Object.keys(LOCATIONS_DB);

export const generateRandomTransaction = (userId = null, forceGood = false) => {
  const isFraud = !forceGood && Math.random() > 0.85;
  const isFlagged = !forceGood && !isFraud && Math.random() > 0.7;
  
  let status = 'Approved';
  let statusColor = 'success';
  let riskScore = Math.floor(Math.random() * 30);
  
  if (isFraud) {
    status = 'Blocked';
    statusColor = 'error';
    riskScore = Math.floor(Math.random() * 20) + 80;
  } else if (isFlagged) {
    status = 'Flagged';
    statusColor = 'warning';
    riskScore = Math.floor(Math.random() * 40) + 40;
  }
  
  const devices = ['iOS', 'Android', 'Web', 'API'];
  const channels = ['mobile', 'mobile', 'web', 'POS'];
  const devIdx = Math.floor(Math.random() * devices.length);
  
  const city = CITIES[Math.floor(Math.random() * CITIES.length)];
  const locData = LOCATIONS_DB[city];
  
  // Provide random recent timestamp (within last 24h)
  const d = new Date();
  d.setMinutes(d.getMinutes() - Math.floor(Math.random() * 1440));

  const generatedUserId = userId || ('U' + (Math.floor(Math.random() * 90000) + 10000));
  // By default randomize target receiver
  const receiverId = 'AC' + (Math.floor(Math.random() * 900) + 100);

  return {
    id: 'TXN' + (Math.floor(Math.random() * 9000) + 1000),
    user_id: generatedUserId,
    receiver_id: receiverId,
    amount: (Math.random() * 1500).toFixed(2),
    timestamp: d.toISOString(),
    displayTime: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    ip_address: Math.floor(Math.random()*255) + '.' + Math.floor(Math.random()*255) + '.x.x',
    city: city,
    state: locData.state,
    country: locData.country,
    latitude: locData.lat,
    longitude: locData.lon,
    device_id: devices[devIdx],
    transaction_channel: channels[devIdx],
    riskScore,
    status,
    statusColor,
    isNew: true,
    fraudScore: (riskScore / 100).toFixed(2)
  };
};

export const getSimulationSequence = () => {
  const now = new Date();
  
  const t1 = new Date(now);
  t1.setMinutes(now.getMinutes() - 15); // 10:00 AM eq
  
  const t2 = new Date(now);
  t2.setMinutes(now.getMinutes() - 5);  // 10:10 AM eq
  
  const t3 = new Date(now); // 10:15 AM eq
  
  return [
    {
      id: 'TXN1001',
      user_id: MOCK_USER_ID,
      amount: "1200.00",
      timestamp: t1.toISOString(),
      displayTime: t1.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ip_address: '103.14.22.x',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      latitude: 19.0760,
      longitude: 72.8777,
      device_id: 'iOS',
      transaction_channel: 'mobile',
      riskScore: 12,
      status: 'Approved',
      statusColor: 'success',
      isNew: false
    },
    {
      id: 'TXN1002',
      user_id: MOCK_USER_ID,
      amount: "800.00",
      timestamp: t2.toISOString(),
      displayTime: t2.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ip_address: '103.14.35.x',
      city: 'Pune',
      state: 'Maharashtra',
      country: 'India',
      latitude: 18.5204,
      longitude: 73.8567,
      device_id: 'iOS',
      transaction_channel: 'mobile',
      riskScore: 18,
      status: 'Approved',
      statusColor: 'success',
      isNew: false
    },
    {
      id: 'TXN1003',
      user_id: MOCK_USER_ID,
      amount: "50000.00",
      timestamp: t3.toISOString(),
      displayTime: t3.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ip_address: '92.11.45.x',
      city: 'Dubai',
      state: '',
      country: 'UAE',
      latitude: 25.2048,
      longitude: 55.2708,
      device_id: 'Android',
      transaction_channel: 'web',
      riskScore: 95, // Will be overridden by engine but preset for init
      status: 'Blocked',
      statusColor: 'error',
      isNew: true
    }
  ];
};
