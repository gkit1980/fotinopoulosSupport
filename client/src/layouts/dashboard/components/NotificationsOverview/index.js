/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================

* Product Page: https://www.creative-tim.com/product/material-dashboard-react
* Copyright 2023 Creative Tim (https://www.creative-tim.com)

Coded by www.creative-tim.com

 =========================================================

* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

// @mui material components
import Card from "@mui/material/Card";


// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import React, { useEffect,useState } from 'react';
import Skeleton from 'react-loading-skeleton';
import Button from '@mui/material/Button'; // Import Material-UI Button


function NotificationsOverview() {
  const [notifications, setNotifications] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const notificationsPerPage = 20;

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setLoadError(false);

    fetch(`https://entypafotinopoulosserver.azurewebsites.net/notification/paged?page=${currentPage}&limit=${notificationsPerPage}`, {
      signal: controller.signal,
    })
      .then(response => {
        if (!response.ok) {
          throw new Error(`Notification request failed: ${response.status}`);
        }
        return response.json();
      })
      .then(({ items, total }) => {
        setNotifications(items);
        setTotalCount(total);
      })
      .catch(error => {
        if (error.name === 'AbortError') {
          return;
        }

        console.error('Failed to load notifications:', error);
        setLoadError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [currentPage]);


const formatDate = (isoString) => {
  const date = new Date(isoString);

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
  const year = date.getFullYear();

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
};


  return (
    <Card sx={{ height: "100%" }}>
      <MDBox pt={3} px={3}>
        <MDTypography variant="h6" fontWeight="medium">
         Τελευταίες Ενέργειες
        </MDTypography>
        <MDBox mt={1} mb={2}>
          {isLoading ? (
            <Skeleton width="100%" height={20} count={3} />
          ) : loadError ? (
            <MDTypography color="error">
              Δεν ήταν δυνατή η φόρτωση των ειδοποιήσεων.
            </MDTypography>
          ) : notifications.length === 0 ? (
            <MDTypography color="text">Δεν υπάρχουν ειδοποιήσεις.</MDTypography>
          ) : (
            <ul>
              {notifications.map(notification => (
                <li key={notification._id}>
                  <MDTypography variant="h6" fontWeight="regular">
                    {notification.title}: {notification.message} στις {formatDate(notification.createdAt)}
                  </MDTypography>
                </li>
              ))}
            </ul>
          )}
        {totalCount > notificationsPerPage && !loadError && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '20px',gap: '20px' }}>
              <Button
                variant="contained"
                color="primary"
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1 || isLoading}
                style={{ color: 'white' }}
              >
                Προηγούμενο
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage * notificationsPerPage >= totalCount || isLoading}
                style={{ color: 'white' }}
              >
                Επόμενο
              </Button>
              <MDTypography variant="button" color="text">
                Σελίδα {currentPage} από {Math.ceil(totalCount / notificationsPerPage)}
              </MDTypography>
            </div>
          )}
        </MDBox>
      </MDBox>
 
    </Card>
  );
}

export default NotificationsOverview;
