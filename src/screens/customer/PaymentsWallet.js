// src/screens/customer/PaymentsWallet.js
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Modal } from 'react-native';

const PaymentsWallet = () => {
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'completed'
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [walletBalance, setWalletBalance] = useState(1250.00); // Initial wallet balance
  
  // Initial transactions state
  const [transactions, setTransactions] = useState({
    pending: [
      { 
        id: '2', 
        service: 'Washing Machine Repair', 
        amount: 500.00, 
        status: 'Pending', 
        date: '2023-10-15',
        technician: 'John Doe',
        serviceDate: '2023-10-14',
        description: 'Repair of washing machine motor and drainage system'
      },
      { 
        id: '3', 
        service: 'AC Repair', 
        amount: 800.00, 
        status: 'Pending', 
        date: '2023-10-16',
        technician: 'Maria Santos',
        serviceDate: '2023-10-15',
        description: 'AC cleaning and refrigerant refill'
      },
    ],
    completed: [
      { 
        id: '1', 
        service: 'Vehicle Repair', 
        amount: 450.00, 
        status: 'Paid', 
        date: '2023-10-10',
        technician: 'Robert Lim',
        serviceDate: '2023-10-09',
        description: 'Brake system repair and maintenance',
        paymentMethod: 'Wallet',
        transactionId: 'TX123456'
      },
      { 
        id: '4', 
        service: 'Plumbing Service', 
        amount: 300.00, 
        status: 'Paid', 
        date: '2023-10-05',
        technician: 'James Wilson',
        serviceDate: '2023-10-04',
        description: 'Faucet replacement and pipe repair',
        paymentMethod: 'Wallet',
        transactionId: 'TX789012'
      },
    ]
  });

  const paymentMethods = [
    { id: '1', name: 'GCash', type: 'G' },
    { id: '2', name: 'Credit Card', type: '💳' },
    { id: '3', name: 'Bank Transfer', type: '🏦' },
    { id: '4', name: 'PayMaya', type: 'maya' },
    { id: '5', name: 'Cash', type: '💰' },
  ];

  const handleTopUp = (method) => {
    console.log('Selected payment method:', method);
    // Implement top-up logic here
    alert(`Top up using ${method.name}`);
    setShowPaymentMethods(false);
  };

  const handleRequestRefund = (transaction) => {
    console.log('Request refund for:', transaction);
    alert(`Refund requested for ${transaction.service}`);
  };

  const handlePayNow = (transaction) => {
    console.log('Pay now for:', transaction);
    setSelectedTransaction(transaction);
    setShowConfirmation(true);
  };

  const confirmPayment = () => {
    if (!selectedTransaction) return;

    const transactionAmount = selectedTransaction.amount;
    
    // Check if wallet has sufficient balance
    if (walletBalance >= transactionAmount) {
      // Deduct from wallet balance
      const newBalance = walletBalance - transactionAmount;
      setWalletBalance(newBalance);
      
      // Generate transaction ID
      const transactionId = 'TX' + Math.random().toString(36).substr(2, 9).toUpperCase();
      
      // Create completed transaction object
      const completedTransaction = {
        ...selectedTransaction,
        status: 'Paid',
        paymentMethod: 'Wallet',
        transactionId: transactionId,
        paidDate: new Date().toISOString().split('T')[0] // Today's date
      };
      
      // Update transactions: remove from pending, add to completed
      setTransactions(prevTransactions => {
        const updatedPending = prevTransactions.pending.filter(
          transaction => transaction.id !== selectedTransaction.id
        );
        
        const updatedCompleted = [completedTransaction, ...prevTransactions.completed];
        
        return {
          pending: updatedPending,
          completed: updatedCompleted
        };
      });
      
      console.log(`Payment confirmed: ${selectedTransaction.amount} deducted from wallet`);
      console.log(`New wallet balance: ${newBalance}`);
      
      alert(`Payment of P${transactionAmount.toFixed(2)} for ${selectedTransaction.service} was successful!\nNew balance: P${newBalance.toFixed(2)}`);
      
      // Close modal and reset selection
      setShowConfirmation(false);
      setSelectedTransaction(null);
      
      // Switch to completed tab to show the paid transaction
      setActiveTab('completed');
    } else {
      alert('Insufficient balance! Please top up your wallet.');
      setShowConfirmation(false);
      setSelectedTransaction(null);
    }
  };

  const handleViewReceipt = (transaction) => {
    console.log('View receipt for:', transaction);
    setSelectedTransaction(transaction);
    setShowReceipt(true);
  };

  const formatCurrency = (amount) => {
    return `P${amount.toFixed(2)}`;
  };

  const renderTransactionItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.transactionItem}
      onPress={() => handleViewReceipt(item)}
    >
      <View style={styles.transactionLeft}>
        <Text style={styles.transactionService}>{item.service}</Text>
        <Text style={styles.transactionDate}>{item.date}</Text>
        <Text style={styles.transactionTechnician}>Technician: {item.technician}</Text>
        {item.status === 'Paid' && (
          <Text style={styles.paymentMethod}>Paid with: {item.paymentMethod}</Text>
        )}
      </View>
      <View style={styles.transactionRight}>
        <Text style={styles.transactionAmount}>{formatCurrency(item.amount)}</Text>
        <Text style={[
          styles.transactionStatus,
          item.status === 'Paid' ? styles.paid : styles.pending
        ]}>
          {item.status}
        </Text>
        
        {activeTab === 'pending' ? (
          <TouchableOpacity 
            style={styles.payButton}
            onPress={(e) => {
              e.stopPropagation(); // Prevent triggering the parent TouchableOpacity
              handlePayNow(item);
            }}
          >
            <Text style={styles.payButtonText}>Pay Now</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={styles.smallRefundButton}
            onPress={(e) => {
              e.stopPropagation(); // Prevent triggering the parent TouchableOpacity
              handleRequestRefund(item);
            }}
          >
            <Text style={styles.smallRefundText}>Request Refund</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Balance Section */}
      <View style={styles.balanceSection}>
        <Text style={styles.balanceLabel}>Available Balance:</Text>
        <Text style={styles.balanceAmount}>{formatCurrency(walletBalance)}</Text>
        <TouchableOpacity 
          style={styles.topUpButton}
          onPress={() => setShowPaymentMethods(true)}
        >
          <Text style={styles.topUpText}>Top Up</Text>
        </TouchableOpacity>
      </View>

      {/* Request Refund Button */}
      <TouchableOpacity style={styles.refundButton}>
        <Text style={styles.refundText}>Request Refund</Text>
      </TouchableOpacity>

      {/* Transaction Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'pending' && styles.activeTab]}
          onPress={() => setActiveTab('pending')}
        >
          <Text style={[styles.tabText, activeTab === 'pending' && styles.activeTabText]}>
            Pending Transactions
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'completed' && styles.activeTab]}
          onPress={() => setActiveTab('completed')}
        >
          <Text style={[styles.tabText, activeTab === 'completed' && styles.activeTabText]}>
            Completed Transactions
          </Text>
        </TouchableOpacity>
      </View>

      {/* Transactions List */}
      <FlatList
        data={transactions[activeTab]}
        keyExtractor={item => item.id}
        renderItem={renderTransactionItem}
        style={styles.transactionsList}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              {activeTab === 'pending' ? 'No pending transactions' : 'No completed transactions'}
            </Text>
          </View>
        }
      />

      {/* Payment Confirmation Modal */}
      <Modal
        visible={showConfirmation}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowConfirmation(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Confirm Payment</Text>
            
            {selectedTransaction && (
              <View style={styles.confirmationContent}>
                <View style={styles.paymentMethodDisplay}>
                  <Text style={styles.walletIcon}>💼</Text>
                  <Text style={styles.walletText}>Wallet Payment</Text>
                </View>

                <Text style={styles.confirmationText}>
                  You are about to pay <Text style={styles.highlight}>{formatCurrency(selectedTransaction.amount)}</Text> for:
                </Text>
                <Text style={styles.serviceName}>{selectedTransaction.service}</Text>
                
                <View style={styles.paymentDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Payment Method:</Text>
                    <Text style={styles.detailValue}>Wallet</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Current Balance:</Text>
                    <Text style={styles.detailValue}>{formatCurrency(walletBalance)}</Text>
                  </View>
                  
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Amount to Pay:</Text>
                    <Text style={styles.detailValue}>{formatCurrency(selectedTransaction.amount)}</Text>
                  </View>
                  
                  <View style={[styles.detailRow, styles.newBalanceRow]}>
                    <Text style={styles.detailLabel}>New Balance:</Text>
                    <Text style={[
                      styles.detailValue, 
                      styles.newBalance,
                      walletBalance >= selectedTransaction.amount ? styles.sufficient : styles.insufficient
                    ]}>
                      {formatCurrency(walletBalance - selectedTransaction.amount)}
                    </Text>
                  </View>
                </View>

                {walletBalance < selectedTransaction.amount && (
                  <Text style={styles.insufficientText}>
                    ❌ Insufficient balance! Please top up your wallet.
                  </Text>
                )}
              </View>
            )}

            <View style={styles.confirmationButtons}>
              <TouchableOpacity 
                style={[styles.confirmButton, walletBalance < selectedTransaction?.amount && styles.disabledButton]}
                onPress={confirmPayment}
                disabled={walletBalance < selectedTransaction?.amount}
              >
                <Text style={styles.confirmButtonText}>
                  {walletBalance >= selectedTransaction?.amount ? 'Confirm Payment' : 'Insufficient Balance'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => {
                  setShowConfirmation(false);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Payment Methods Modal (Only for Top Up) */}
      <Modal
        visible={showPaymentMethods}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPaymentMethods(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Top Up Wallet</Text>
            
            <View style={styles.topUpInfo}>
              <Text style={styles.topUpInfoText}>Select payment method to add funds to your wallet</Text>
              <Text style={styles.currentBalance}>Current Balance: {formatCurrency(walletBalance)}</Text>
            </View>

            <FlatList
              data={paymentMethods}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity 
                  style={styles.paymentMethodItem}
                  onPress={() => handleTopUp(item)}
                >
                  <Text style={styles.methodIcon}>{item.type}</Text>
                  <Text style={styles.methodName}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />

            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowPaymentMethods(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Receipt Modal */}
      <Modal
        visible={showReceipt}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowReceipt(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.receiptModal]}>
            <Text style={styles.receiptTitle}>Service Receipt</Text>
            
            {selectedTransaction && (
              <View style={styles.receiptContent}>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Service:</Text>
                  <Text style={styles.receiptValue}>{selectedTransaction.service}</Text>
                </View>
                
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Amount:</Text>
                  <Text style={styles.receiptValue}>{formatCurrency(selectedTransaction.amount)}</Text>
                </View>
                
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Technician:</Text>
                  <Text style={styles.receiptValue}>{selectedTransaction.technician}</Text>
                </View>
                
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Service Date:</Text>
                  <Text style={styles.receiptValue}>{selectedTransaction.serviceDate}</Text>
                </View>
                
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Description:</Text>
                  <Text style={styles.receiptValue}>{selectedTransaction.description}</Text>
                </View>
                
                {selectedTransaction.status === 'Paid' && (
                  <>
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptLabel}>Payment Method:</Text>
                      <Text style={styles.receiptValue}>{selectedTransaction.paymentMethod}</Text>
                    </View>
                    
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptLabel}>Transaction ID:</Text>
                      <Text style={styles.receiptValue}>{selectedTransaction.transactionId}</Text>
                    </View>
                    
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptLabel}>Paid Date:</Text>
                      <Text style={styles.receiptValue}>{selectedTransaction.paidDate}</Text>
                    </View>
                    
                    <View style={styles.receiptRow}>
                      <Text style={styles.receiptLabel}>Status:</Text>
                      <Text style={[styles.receiptValue, styles.paid]}>{selectedTransaction.status}</Text>
                    </View>
                  </>
                )}
              </View>
            )}

            <View style={styles.receiptActions}>
              <TouchableOpacity 
                style={[styles.receiptButton, styles.shareButton]}
                onPress={() => alert('Share receipt functionality')}
              >
                <Text style={styles.receiptButtonText}>Share Receipt</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.receiptButton, styles.downloadButton]}
                onPress={() => alert('Download receipt functionality')}
              >
                <Text style={styles.receiptButtonText}>Download PDF</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowReceipt(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#77A7D6',
    padding: 15,
  },
  balanceSection: {
    backgroundColor: '#e3f2fd',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  topUpButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 20,
  },
  topUpText: {
    color: '#fff',
    fontWeight: '600',
  },
  refundButton: {
    backgroundColor: '#FFBD59',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  refundText: {
    color: '#333',
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    position: 'relative',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#051766ff',
  },
  tabText: {
    fontSize: 14,
    color: '#051766ff',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#3d54bbff',
  },
  badge: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 5,
  },
  badgeText: {
    color: '#051766ff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  transactionsList: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
    marginBottom: 8,
  },
  transactionLeft: {
    flex: 1,
  },
  transactionService: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: '#051766ff',
    marginBottom: 2,
  },
  transactionTechnician: {
    fontSize: 12,
    color: '#051766ff',
    marginBottom: 2,
  },
  paymentMethod: {
    fontSize: 11,
    color: '#007AFF',
    fontStyle: 'italic',
  },
  transactionRight: {
    alignItems: 'flex-end',
    minWidth: 100,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  transactionStatus: {
    fontSize: 12,
    marginBottom: 8,
    fontWeight: '500',
  },
  paid: {
    color: '#34C759',
  },
  pending: {
    color: '#FF9500',
  },
  payButton: {
    backgroundColor: '#FFBD59',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  payButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  smallRefundButton: {
    backgroundColor: '#f8f8f8',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  smallRefundText: {
    fontSize: 10,
    color: '#666',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  // Payment Method Display
  paymentMethodDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f8ff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  walletIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  walletText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  // Top Up Info
  topUpInfo: {
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  topUpInfoText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
    marginBottom: 5,
  },
  currentBalance: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
    textAlign: 'center',
  },
  paymentMethodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  methodIcon: {
    fontSize: 24,
    marginRight: 15,
    width: 30,
  },
  methodName: {
    fontSize: 16,
    color: '#333',
  },
  closeButton: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  closeButtonText: {
    color: '#333',
    fontWeight: '600',
  },
  // Confirmation Modal Styles
  confirmationContent: {
    marginBottom: 20,
  },
  confirmationText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 10,
  },
  serviceName: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
    marginBottom: 20,
  },
  paymentDetails: {
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  newBalanceRow: {
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingTop: 8,
    marginTop: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  newBalance: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  sufficient: {
    color: '#34C759',
  },
  insufficient: {
    color: '#FF3B30',
  },
  insufficientText: {
    color: '#FF3B30',
    textAlign: 'center',
    fontWeight: '600',
    marginTop: 10,
  },
  confirmationButtons: {
    marginTop: 10,
  },
  confirmButton: {
    backgroundColor: '#34C759',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  disabledButton: {
    backgroundColor: '#C7C7CC',
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#333',
    fontWeight: '600',
  },
  // Receipt Modal Styles
  receiptModal: {
    maxHeight: '85%',
  },
  receiptTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  receiptContent: {
    marginBottom: 20,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  receiptLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    flex: 1,
  },
  receiptValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '400',
    flex: 1,
    textAlign: 'right',
  },
  receiptActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  receiptButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  shareButton: {
    backgroundColor: '#007AFF',
  },
  downloadButton: {
    backgroundColor: '#34C759',
  },
  receiptButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default PaymentsWallet;