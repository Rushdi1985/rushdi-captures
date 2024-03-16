"use client";
import { authHeaders } from "@/constants/getCookies";
import { getStories } from "@/service/homeService";
import {
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
} from "@mui/material";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
// import EditModal from "./EditPortfolio";
const EditModal = dynamic(() => import("./EditPortfolio"));

const CustomTable = ({ data, columns }) => {
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("title");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const { refresh } = useRouter();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedRowData, setSelectedRowData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const sortedData = stableSort(
    data?.data || [],
    getComparator(order, orderBy)
  ).slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this Story?")) {
      return;
    }
    try {
      setLoading(true);
      const res = await fetch(`/api/story/${id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      const result = await res.json();

      if (result.success) {
        toast.success("Story deleted successfully");
        await getStories();
        refresh();
      } else {
        toast.error(result?.error || "Something went wrong");
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
      refresh();
    }
  };
  const handleEdit = (rowData) => {
    setSelectedRowData(rowData);
    setIsEditModalOpen(true);
  };

  return (
    <>
      <Link
        style={{
          padding: "1rem 1.5rem",
          position: "relative",
        }}
        href={{
          pathname: "/dashboard/stories/add",
        }}
      >
        <Button
          variant="contained"
          sx={{
            m: 1,
            position: "fixed",
            top: "60px",
            right: "0",
            width: "fit-content",
          }}
          color="success"
          size="large"
          align="right"
        >
          {" "}
          Add New
        </Button>
      </Link>
      <TableContainer
        component={Paper}
        sx={{ width: "100%", m: "40px auto 0" }}
      >
        <Table>
          <TableHead sx={{ backgroundColor: "#f5f5f5" }}>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  align="center"
                  sx={{ minWidth: 100, fontWeight: "bold", fontSize: "16px" }}
                  key={column.id}
                >
                  <TableSortLabel
                    // active={orderBy === column.id}
                    active={true}
                    direction={orderBy === column.id ? order : "asc"}
                    onClick={() => handleRequestSort(column.id)}
                  >
                    {column.label}
                  </TableSortLabel>
                </TableCell>
              ))}
              <TableCell
                align="center"
                sx={{ minWidth: 100, fontWeight: "bold", fontSize: "16px" }}
              >
                Edit
              </TableCell>
              <TableCell
                align="center"
                sx={{ minWidth: 100, fontWeight: "bold", fontSize: "16px" }}
              >
                Others Images
              </TableCell>
              <TableCell
                align="center"
                sx={{ minWidth: 100, fontWeight: "bold", fontSize: "16px" }}
              >
                Delete
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedData.map((rowData, rowIndex) => (
              <TableRow key={rowIndex}>
                <TableCell
                  sx={{
                    maxWidth: 150,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {rowData.title}
                </TableCell>
                <TableCell
                  sx={{
                    maxWidth: 150,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {rowData?.description1?.slice(0, 40)}
                </TableCell>
                <TableCell
                  sx={{
                    maxWidth: 150,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {rowData?.description2?.slice(0, 40)}
                </TableCell>
                <TableCell
                  sx={{
                    maxWidth: 150,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {rowData?.description3?.slice(0, 40)}
                </TableCell>
                <TableCell align="center">
                  <Image
                    src={rowData.featured1}
                    alt=""
                    width={80}
                    height={80}
                  />
                </TableCell>
                <TableCell align="center">
                  <Image
                    src={rowData.featured2}
                    alt=""
                    width={80}
                    height={80}
                  />
                </TableCell>
                <TableCell align="center">
                  <Image
                    src={rowData.featured3}
                    alt=""
                    width={80}
                    height={80}
                  />
                </TableCell>

                <TableCell
                  align="center"
                  sx={{
                    maxWidth: 150,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {rowData?.location?.slice(0, 40)}
                </TableCell>
                <TableCell align="center">
                  {rowData.homeFeatured.toString()}
                </TableCell>
                <TableCell align="center">
                  <Button
                    onClick={() => handleEdit(rowData)}
                    variant="outlined"
                    color="primary"
                    size="small"
                    disabled={loading}
                  >
                    Edit
                  </Button>
                </TableCell>
                <TableCell align="center">
                  <Button
                    LinkComponent={Link}
                    href={`/dashboard/stories/view-all/${rowData?.slug}`}
                    variant="outlined"
                    color="secondary"
                    size="small"
                    disabled={loading}
                  >
                    View Images
                  </Button>
                </TableCell>
                <TableCell align="center">
                  <Button
                    onClick={() => handleDelete(rowData._id)}
                    variant="outlined"
                    color="secondary"
                    size="small"
                    disabled={loading}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={data?.data?.length || 0}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(e, newPage) => setPage(newPage)}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
      />
      <EditModal
        open={isEditModalOpen}
        handleClose={() => setIsEditModalOpen(false)}
        rowData={selectedRowData}
      />
    </>
  );
};

export default CustomTable;

function descendingComparator(a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) {
    return -1;
  }
  if (b[orderBy] > a[orderBy]) {
    return 1;
  }
  return 0;
}

function getComparator(order, orderBy) {
  return order === "desc"
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

function stableSort(array, comparator) {
  const stabilizedThis = array.map((el, index) => [el, index]);
  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) {
      return order;
    }
    return a[1] - b[1];
  });
  return stabilizedThis.map((el) => el[0]);
}
