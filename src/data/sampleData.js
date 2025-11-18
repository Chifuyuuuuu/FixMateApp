// src/data/sampleData.js
export const generateSampleData = async () => {
  const sampleUser = {
    id: '1',
    name: 'Kharyll Joyce',
    email: 'kharyll@example.com',
    phone: '+63 912 345 6789',
    userType: 'customer',
    address: '123 Main Street, Dangcagan, Bukidnon',
    joinDate: new Date().toISOString()
  };

  const sampleRepairerProfile = {
    id: '1',
    name: 'John Repairer',
    email: 'john@repairer.com',
    phone: '+63 912 345 6789',
    userType: 'repairer',
    balance: '₱7,250.00',
    completedJobs: 15,
    rating: '4.8',
    memberSince: '2024',
    expertise: ['Appliances', 'Electronics'],
    address: '456 Repair Street, Valencia City'
  };

  const sampleTransactions = [
    {
      id: '1',
      type: 'earning',
      amount: 500,
      description: 'Washing Machine Repair',
      customer: 'Maria Clara',
      date: new Date('2024-01-15').toISOString(),
      status: 'completed',
      serviceType: 'Appliances',
      jobId: 'JOB001'
    },
    // ... more sample data
  ];

  return { sampleUser, sampleRepairerProfile, sampleTransactions };
};