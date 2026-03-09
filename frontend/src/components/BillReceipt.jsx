import React, { forwardRef } from 'react'

const BillReceipt = forwardRef(({ billData }, ref) => {
  if (!billData) return null

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div 
      ref={ref}
      className="bill-receipt"
      style={{
        width: '100%',
        maxWidth: '400px',
        margin: '0 auto',
        padding: '20px',
        backgroundColor: 'white',
        fontFamily: 'Arial, sans-serif',
        fontSize: '14px',
        lineHeight: '1.4',
        color: '#333'
      }}
    >
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h1 style={{ 
          margin: '0 0 5px 0', 
          fontSize: '20px', 
          fontWeight: 'bold',
          color: '#2c3e50'
        }}>
          Sarathe International Parlour
        </h1>
        <p style={{ margin: '0', fontSize: '12px', color: '#666' }}>
          Your Beauty Destination
        </p>
      </div>

      {/* Bill Info */}
      <div style={{ 
        border: '2px solid #333', 
        padding: '15px', 
        marginBottom: '15px',
        borderRadius: '5px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontWeight: 'bold' }}>Bill No:</span>
          <span>{billData.billNumber}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontWeight: 'bold' }}>Date:</span>
          <span>{formatDate(billData.billDate || billData.createdAt)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontWeight: 'bold' }}>Time:</span>
          <span>{formatTime(billData.billDate || billData.createdAt)}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 'bold' }}>Customer:</span>
          <span>{billData.customerName}</span>
        </div>
      </div>

      {/* Services Table */}
      <div style={{ marginBottom: '15px' }}>
        <h3 style={{ 
          margin: '0 0 10px 0', 
          fontSize: '16px', 
          fontWeight: 'bold',
          borderBottom: '1px solid #333',
          paddingBottom: '5px'
        }}>
          Services
        </h3>
        
        {/* Table Header */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '2fr 1.5fr 1fr',
          borderBottom: '1px solid #333',
          paddingBottom: '5px',
          fontSize: '12px',
          fontWeight: 'bold'
        }}>
          <span>Service</span>
          <span>Employee</span>
          <span style={{ textAlign: 'right' }}>Price</span>
        </div>

        {/* Table Rows */}
        {billData.items && billData.items.map((item, index) => (
          <div 
            key={index}
            style={{ 
              display: 'grid', 
              gridTemplateColumns: '2fr 1.5fr 1fr',
              borderBottom: '1px solid #eee',
              padding: '5px 0',
              fontSize: '12px'
            }}
          >
            <span>{item.service?.name || 'Service'}</span>
            <span>{item.employee?.name || 'Staff'}</span>
            <span style={{ textAlign: 'right' }}>
              ₹{item.price ? item.price.toFixed(2) : '0.00'}
            </span>
          </div>
        ))}
      </div>

      {/* Total Section */}
      <div style={{ marginBottom: '15px' }}>
        {billData.discount && billData.discount > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
            <span>Subtotal:</span>
            <span>₹{billData.subtotal ? billData.subtotal.toFixed(2) : '0.00'}</span>
          </div>
        )}
        {billData.discount && billData.discount > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
            <span>Discount:</span>
            <span>-₹{billData.discount.toFixed(2)}</span>
          </div>
        )}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          borderTop: '2px solid #333',
          paddingTop: '5px',
          fontWeight: 'bold',
          fontSize: '16px'
        }}>
          <span>Total Amount:</span>
          <span>₹{billData.totalAmount ? billData.totalAmount.toFixed(2) : '0.00'}</span>
        </div>
      </div>

      {/* Payment Info */}
      <div style={{ 
        backgroundColor: '#f8f9fa',
        padding: '10px',
        borderRadius: '5px',
        marginBottom: '15px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontWeight: 'bold' }}>Payment Mode:</span>
          <span style={{ textTransform: 'uppercase' }}>
            {billData.paymentMode || 'N/A'}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '5px' }}>
          <span style={{ fontWeight: 'bold' }}>Status:</span>
          <span style={{ color: billData.paymentStatus === 'Paid' ? '#28a745' : '#dc3545' }}>
            {billData.paymentStatus || 'Paid'}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div style={{ 
        textAlign: 'center', 
        marginTop: '20px',
        paddingTop: '15px',
        borderTop: '1px solid #eee'
      }}>
        <p style={{ 
          margin: '0', 
          fontSize: '14px', 
          fontWeight: 'bold',
          color: '#2c3e50'
        }}>
          Thank you for visiting!
        </p>
        <p style={{ 
          margin: '5px 0 0 0', 
          fontSize: '11px', 
          color: '#666'
        }}>
          Visit Again Soon
        </p>
      </div>

      {/* Contact Info */}
      <div style={{ 
        textAlign: 'center', 
        marginTop: '15px',
        fontSize: '10px',
        color: '#999'
      }}>
        <p style={{ margin: '2px 0' }}>
          For any queries, contact us
        </p>
      </div>
    </div>
  )
})

BillReceipt.displayName = 'BillReceipt'

export default BillReceipt
