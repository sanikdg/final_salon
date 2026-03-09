import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api.js'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import BillReceipt from '../../components/BillReceipt.jsx'
import './BillDetails.css'

const BillDetails = () => {
  const { billId } = useParams()
  const navigate = useNavigate()
  const [bill, setBill] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  
  // Ref for printing
  const billReceiptRef = useRef(null)

  useEffect(() => {
    if (billId) {
      fetchBillDetails()
    } else {
      setError('No bill ID provided')
      setLoading(false)
    }
  }, [billId])

  const fetchBillDetails = async () => {
    try {
      setLoading(true)
      setError('')
      
      const response = await api.get(`/bills/${billId}`)
      setBill(response.data)
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to load bill details'
      setError(errorMessage)
      console.error('Error fetching bill:', err)
    } finally {
      setLoading(false)
    }
  }

  // Print functionality using window.print
  const handlePrintBill = () => {
    if (!billReceiptRef.current) {
      setError('Bill receipt not ready for printing')
      return
    }
    
    // Create a new window for printing
    const printWindow = window.open('', '_blank', 'width=800,height=600')
    
    if (!printWindow) {
      setError('Please allow popups for printing')
      return
    }
    
    const receiptContent = billReceiptRef.current.innerHTML
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Bill_${bill?.billNumber}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              font-size: 14px; 
              line-height: 1.4; 
              color: #333;
              margin: 0;
              padding: 20px;
              background: white;
            }
            .bill-receipt { 
              width: 100%; 
              max-width: 400px; 
              margin: 0 auto; 
              background: white; 
            }
            @media print {
              body { margin: 0; padding: 10px; }
              .no-print { display: none !important; }
            }
          </style>
        </head>
        <body>
          ${receiptContent}
        </body>
      </html>
    `)
    
    printWindow.document.close()
    printWindow.focus()
    
    // Wait for content to load, then print
    setTimeout(() => {
      try {
        printWindow.print()
        // Don't close immediately, let user handle print dialog
        setTimeout(() => {
          printWindow.close()
        }, 1000)
      } catch (error) {
        console.error('Print error:', error)
        setError('Failed to print. Please try again.')
        printWindow.close()
      }
    }, 500)
  }

  // PDF download functionality using jsPDF + html2canvas
  const handleDownloadPDF = async () => {
    if (!billReceiptRef.current || !bill) return

    setIsGeneratingPDF(true)
    try {
      const canvas = await html2canvas(billReceiptRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false
      })

      const imgData = canvas.toDataURL('image/png', 1.0)
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      })

      const imgWidth = 210 // A4 width in mm
      const pageHeight = 297 // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight

      // Add first page
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight)
      heightLeft -= pageHeight

      // Add additional pages if needed
      while (heightLeft >= 0) {
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, -heightLeft, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }

      // Save PDF with proper filename
      const fileName = `Bill_${bill.billNumber}.pdf`
      pdf.save(fileName)
      
      console.log('PDF generated successfully:', fileName)
    } catch (error) {
      console.error('Error generating PDF:', error)
      setError('Failed to generate PDF. Please try again.')
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  const handleGoBack = () => {
    navigate('/admin/dashboard/daily-reports')
  }

  if (loading) {
    return (
      <div className="bill-details-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading bill details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bill-details-page">
        <div className="error-container">
          <div className="alert alert-error">
            {error}
          </div>
          <button onClick={handleGoBack} className="btn-back">
            ← Back to Reports
          </button>
        </div>
      </div>
    )
  }

  if (!bill) {
    return (
      <div className="bill-details-page">
        <div className="error-container">
          <div className="alert alert-error">
            Bill not found
          </div>
          <button onClick={handleGoBack} className="btn-back">
            ← Back to Reports
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bill-details-page">
      <div className="page-header">
        <div className="header-left">
          <button onClick={handleGoBack} className="btn-back">
            ← Back
          </button>
          <h1>Bill Details</h1>
        </div>
        <div className="header-right">
          <span className="bill-number">{bill.billNumber}</span>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      <div className="bill-content">
        {/* Hidden receipt for printing */}
        <div className="print-only-receipt">
          <BillReceipt 
            ref={billReceiptRef} 
            billData={bill} 
          />
        </div>
        
        {/* Visible receipt for screen */}
        <div className="screen-receipt">
          <BillReceipt billData={bill} />
        </div>
        
        {/* Action Buttons */}
        <div className="bill-actions no-print">
          <button
            onClick={handlePrintBill}
            className="btn-print"
            disabled={!bill}
          >
            🖨️ Print Bill
          </button>
          <button
            onClick={handleDownloadPDF}
            className="btn-pdf"
            disabled={!bill || isGeneratingPDF}
          >
            {isGeneratingPDF ? (
              <>
                <span className="loading-spinner"></span>
                Generating PDF...
              </>
            ) : (
              <>
                📄 Download PDF
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default BillDetails
