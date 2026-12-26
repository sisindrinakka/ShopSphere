
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Clock,
  CheckCircle,
  XCircle,
  Store,
  RefreshCw,
  ArrowRight,
} from 'lucide-react'

import { getUserProfile } from '../../services/authService'
import styles from './SellerRegistrationStatus.module.css'

function SellerRegistrationStatus() {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['profile'],
    queryFn: getUserProfile,
  })

  const status = data?.user?.sellerStatus
  const errorMessage =
    error?.response?.data?.message ||
    'Unable to load your seller registration status.'

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={`${styles.card} ${styles.stateCard}`} aria-live="polite">
          Loading seller registration status...
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className={styles.page}>
        <div
          className={`${styles.card} ${styles.stateCard} ${styles.errorCard}`}
          role="alert"
        >
          <p>{errorMessage}</p>
          <button type="button" className={styles.primaryButton} onClick={() => refetch()}>
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (!status || !['pending', 'approved', 'rejected'].includes(status)) {
    return (
      <div className={styles.page}>
        <div className={`${styles.card} ${styles.stateCard}`} role="status">
          <h1>Seller Status Unavailable</h1>
          <p className={styles.description}>
            Your seller registration status could not be determined.
          </p>
        </div>
      </div>
    )
  }

  const statusDetails = {
    pending: {
      icon: Clock,
      title: 'Application Under Review',
      description:
        'Your seller registration has been submitted successfully. Our admin team is reviewing your application.',
      label: 'Pending Approval',
      className: styles.pending,
    },
    approved: {
      icon: CheckCircle,
      title: 'Congratulations! You Are Approved',
      description:
        'Your seller account has been approved. You can now access your Seller Dashboard.',
      label: 'Approved',
      className: styles.approved,
    },
    rejected: {
      icon: XCircle,
      title: 'Application Rejected',
      description:
        'Unfortunately, your seller application was not approved. Please review the reason and contact support if needed.',
      label: 'Rejected',
      className: styles.rejected,
    },
  }

  const currentStatus = statusDetails[status]
  const StatusIcon = currentStatus.icon

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.storeIcon}>
          <Store size={32} />
        </div>

        <span className={`${styles.statusBadge} ${currentStatus.className}`}>
          <StatusIcon size={16} />
          {currentStatus.label}
        </span>

        <h1>{currentStatus.title}</h1>

        <p className={styles.description}>
          {currentStatus.description}
        </p>

        {status === 'pending' && (
          <div className={styles.infoBox}>
            <Clock size={20} />
            <div>
              <h3>What happens next?</h3>
              <p>
                Our admin team will verify your details. You can access your
                seller dashboard after approval.
              </p>
            </div>
          </div>
        )}

        {status === 'approved' && (
          <Link to="/seller" className={styles.primaryButton}>
            Go to Dashboard <ArrowRight size={18} />
          </Link>
        )}

        {status === 'rejected' && (
          <div className={styles.infoBox}>
            <XCircle size={20} />
            <div>
              <h3>Need assistance?</h3>
              <p>
                Please contact ShopSphere support for more information about
                your application.
              </p>
            </div>
          </div>
        )}

        <div className={styles.footerNote}>
          <RefreshCw size={15} />
          Your registration status will be updated after admin review.
        </div>
      </div>
    </div>
  )
}

export default SellerRegistrationStatus
