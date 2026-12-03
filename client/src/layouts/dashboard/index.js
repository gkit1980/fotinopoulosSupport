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
import Grid from "@mui/material/Grid";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import ReportsBarChart from "examples/Charts/BarCharts/ReportsBarChart";
import ReportsLineChart from "examples/Charts/LineCharts/ReportsLineChart";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";

// Data
import reportsBarChartData from "layouts/dashboard/data/reportsBarChartData";
import reportsLineChartData from "layouts/dashboard/data/reportsLineChartData";
import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css'; // Import skeleton CSS

import { useEffect,useState } from "react";



// Dashboard componentsimport Projects from "layouts/dashboard/components/Projects";
import NotificationsOverview from "layouts/dashboard/components/NotificationsOverview";


const API_URL = "https://entypafotinopoulosserver.azurewebsites.net";

function Dashboard() {
  const { sales, tasks } = reportsLineChartData;

  const [countFunerals,setCountFunerals] = useState(null);
  const [countMemorials,setCountMemorials] = useState(null);
  const [funeralStats, setFuneralStats] = useState(null);
  const [memorialStats, setMemorialStats] = useState(null);
  const [funeralStatsError, setFuneralStatsError] = useState(false);
  const [memorialStatsError, setMemorialStatsError] = useState(false);



  useEffect(() => {
    fetch(`${API_URL}/funeral/`)
      .then(response => response.json())
      .then(data => {
        console.log('Success:', data);
        setCountFunerals(data.length);
        // setIsLoading(false);
      });
  }, []);
  
  
  
  useEffect(() => {
    fetch(`${API_URL}/memorial/`)
      .then(response => response.json())
      .then(data => {
        console.log('Success:', data);
        setCountMemorials(data.length);
        // setMappedData(data);
        // setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/funeral/stats/monthly`)
      .then(response => {
        if (!response.ok) {
          throw new Error(`Funeral stats request failed: ${response.status}`);
        }
        return response.json();
      })
      .then(setFuneralStats)
      .catch(error => {
        console.error('Failed to load monthly funeral stats:', error);
        setFuneralStatsError(true);
      });
  }, []);

  useEffect(() => {
    fetch(`${API_URL}/memorial/stats/monthly`)
      .then(response => {
        if (!response.ok) {
          throw new Error(`Memorial stats request failed: ${response.status}`);
        }
        return response.json();
      })
      .then(setMemorialStats)
      .catch(error => {
        console.error('Failed to load monthly memorial stats:', error);
        setMemorialStatsError(true);
      });
  }, []);

  const getPercentageDisplay = (stats, hasError) => {
    if (hasError) {
      return { color: "error", amount: "Σφάλμα", label: "δεν φορτώθηκαν τα στατιστικά" };
    }
    if (!stats) {
      return { color: "success", amount: <Skeleton width={50} />, label: "από τον προηγούμενο μήνα" };
    }
    if (stats.percentage === null) {
      return { color: "info", amount: "Νέο", label: "σε σχέση με τον προηγούμενο μήνα" };
    }

    const color = stats.percentage > 0 ? "success" : stats.percentage < 0 ? "error" : "info";
    const amount = `${stats.percentage > 0 ? "+" : ""}${stats.percentage}%`;
    return { color, amount, label: "από τον προηγούμενο μήνα" };
  };
  



  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        <Grid container spacing={4}>

          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                icon="leaderboard"
                title="Κηδείες"
                count={countFunerals === null ? <Skeleton width={50} /> : countFunerals}
                percentage={getPercentageDisplay(funeralStats, funeralStatsError)}
              />
            </MDBox>
          </Grid>
          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="success"
                icon="store"
                title="Μνημόσυνα"
                count={countMemorials === null ? <Skeleton width={50} /> : countMemorials}
                percentage={getPercentageDisplay(memorialStats, memorialStatsError)}
              />
            </MDBox>
          </Grid>
        </Grid>
        <MDBox mt={4.5}>
          <Grid container spacing={3}>
            {/* <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsBarChart
                  color="info"
                  title="Κηδείες την εβδομαδα"
                  description="Εβδομαδιαία αναφορά"
                  date="campaign sent 2 days ago"
                  chart={reportsBarChartData}
                />
              </MDBox>
            </Grid> */}
            {/* <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsLineChart
                  color="success"
                  title="Μνημόσυνα"
                  description={
                    <>
                      (<strong>+15%</strong>) increase in today sales.
                    </>
                  }
                  date="updated 4 min ago"
                  chart={sales}
                />
              </MDBox>
            </Grid> */}
            {/* <Grid item xs={12} md={6} lg={4}>
              <MDBox mb={3}>
                <ReportsLineChart
                  color="dark"
                  title="completed tasks"
                  description="Last Campaign Performance"
                  date="just updated"
                  chart={tasks}
                />
              </MDBox>
            </Grid> */}
          </Grid>
        </MDBox>
        <MDBox>
          <Grid container spacing={0}>
            <Grid item xs={12} md={12} lg={12}>
              <NotificationsOverview />
            </Grid>
          </Grid>
        </MDBox>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Dashboard;
