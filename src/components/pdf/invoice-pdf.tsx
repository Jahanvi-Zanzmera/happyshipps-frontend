/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-unused-vars */
import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import { InvoicePDFProps } from '@/api/users/types';


// Define styles for the PDF
const styles = StyleSheet.create({
    body: {
        fontFamily: 'Helvetica',
        padding: 30,
        color: '#333',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#1a237e',
        marginBottom: 15,
        borderBottomWidth: 2,
        borderBottomColor: '#1a237e',
        borderBottomStyle: 'solid',
        paddingBottom: 10,
    },
    headerText: {
        fontSize: 28,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    logo: {
        width: 30,
        height: 30,
    },
    section: {
        marginBottom: 15,
        padding: 12,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderStyle: 'solid',
        borderRadius: 4,
    },
    sectionHeader: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#1a237e',
        marginBottom: 8,
        textTransform: 'uppercase',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
        borderBottomStyle: 'solid',
        paddingBottom: 5,
    },
    table: {
        width: '100%',
        marginTop: 5,
        borderStyle: 'solid',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
        borderBottomStyle: 'solid',
        minHeight: 26, // Made slightly smaller to fit more rows
        alignItems: 'stretch',
    },
    tableHeader: {
        backgroundColor: '#f5f5f5',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
        borderBottomStyle: 'solid',
    },
    tableCell: {
        padding: 6, // Reduced padding to fit more rows
        paddingLeft: 8,
        fontSize: 9,
        color: '#333',
        flexWrap: 'wrap',
        borderRightWidth: 1,
        borderRightColor: '#e0e0e0',
        borderRightStyle: 'solid',
        justifyContent: 'center',
        textAlign: 'left',
        width: '100%',
    },
    tableCellHeader: {
        fontSize: 9,
        fontWeight: 'bold',
        color: '#1a237e',
        padding: 6, // Reduced padding to fit more rows
        paddingLeft: 8,
        flexWrap: 'wrap',
        borderRightWidth: 1,
        borderRightColor: '#e0e0e0',
        borderRightStyle: 'solid',
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    amount: {
        textAlign: 'right',
        fontWeight: 'bold',
    },
    summaryTable: {
        marginTop: 15,
        marginBottom: 10,
        alignSelf: 'flex-end',
        width: '40%',
        borderWidth: 1,
        borderColor: '#e0e0e0',
        borderStyle: 'solid',
    },
    addressSection: {
        width: '45%',
    },
    addressBlock: {
        width: '100%',
        fontSize: 10,
    },
    addressText: {
        fontSize: 10,
        marginBottom: 2,
        color: '#444',
    },
    orderDetailsSection: {
        marginBottom: 30,
        flexGrow: 1,
        width: '100%',
    },
    firstPageContent: {
        marginBottom: 20,
    },
    tableContainer: {
        flexGrow: 1,
        width: '100%',
    },
    billText: {
        fontSize: 10,
        marginBottom: 3,
    },
    pageFooter: {
        marginTop: 15,
    }
});


export const InvoicePDF = ({ data }: InvoicePDFProps) => {
    // Combine all orders from all bills into a single array
    const allOrders = data.bills.reduce((acc: any[], bill: any) => {
        return acc.concat(bill.orders || []);
    }, []);

    // Use the first bill for billing details
    const bill = JSON.parse(JSON.stringify(data.bills[0]));

    if (!bill) {
        throw new Error('No bill data provided');
    }

    // Add null checks for nested objects
    if (!bill.billedFrom || !bill.billedTo) {
        throw new Error('Invalid bill data structure');
    }

    // Check if we have orders
    if (!allOrders || !Array.isArray(allOrders) || allOrders.length === 0) {
        throw new Error('No orders found in the bills');
    }

    // Add logs to track order count
    // console.log(`Total orders combined: ${allOrders.length}`);
    // console.log(`All Order IDs: ${allOrders.map((o: any) => o.orderId).join(', ')}`);

    // Check each order for required properties
    allOrders.forEach((order: any, index: number) => {
        if (!order.orderId || !order.orderDate || !order.consignee) {
            throw new Error(`Invalid order data at index ${index}`);
        }
    });

    const formatCurrency = (amount: number) => {
        return amount.toLocaleString('en-IN', {
            maximumFractionDigits: 2,
            minimumFractionDigits: 2
        });
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).replace(/\//g, '/');
    };

    // Replace fixed records per page with a function that returns different values based on page
    const getRecordsPerPage = (pageIndex: number) => {
        return pageIndex === 0 ? 18 : 23;
    };

    // Calculate total pages needed with variable records per page
    const firstPageRecords = 18;
    const remainingRecords = Math.max(0, allOrders.length - firstPageRecords);
    const remainingPages = Math.ceil(remainingRecords / 23);
    const totalPages = Math.max(1, (allOrders.length > 0 ? 1 : 0) + remainingPages);

    // Create pages array
    const pages = [];

    for (let pageIndex = 0; pageIndex < totalPages; pageIndex++) {
        // Calculate which orders to show on this page
        const recordsOnThisPage = getRecordsPerPage(pageIndex);
        const startIndex = pageIndex === 0 ? 0 : firstPageRecords + (pageIndex - 1) * 23;
        const endIndex = Math.min(startIndex + recordsOnThisPage, allOrders.length);
        const pageOrders = allOrders.slice(startIndex, endIndex);

        pages.push(
            <Page key={pageIndex} size="A4" style={styles.body}>
                <View style={styles.header}>
                    <Image style={styles.logo} src={{ uri: '/assets/images/Logo.png' }} />
                    <Text style={styles.headerText}>HappyShipps</Text>
                </View>

                {pageIndex === 0 && (
                    <View style={styles.firstPageContent}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <View style={{ width: '50%' }}>
                                <Text style={styles.sectionHeader}>Ledger Details</Text>
                                <Text style={styles.billText}>No: {bill.billId}</Text>
                                <Text style={styles.billText}>Date: {formatDate(bill.billingDate)}</Text>
                                <Text style={styles.billText}>Due Date: {formatDate(bill.dueDate)}</Text>
                                <Text style={styles.billText}>Billing Period: {formatDate(bill.billingPeriod.from)} - {formatDate(bill.billingPeriod.to)}</Text>
                            </View>

                            <View style={styles.addressSection}>
                                <Text style={styles.sectionHeader}>To</Text>
                                <Text style={[styles.addressText, { fontWeight: 'bold' }]}>{bill.billedTo.userName}</Text>
                                <Text style={styles.addressText}>{bill.billedTo.email}</Text>
                                <Text style={styles.addressText}>{bill.billedTo.address.street1}</Text>
                                {bill.billedTo.address.street2 && <Text style={styles.addressText}>{bill.billedTo.address.street2}</Text>}
                                <Text style={styles.addressText}>{bill.billedTo.address.city}, {bill.billedTo.address.state}</Text>
                                <Text style={styles.addressText}>{bill.billedTo.address.zip}, {bill.billedTo.address.country}</Text>
                                <Text style={[styles.addressText, { marginTop: 4 }]}>Phone: {bill.billedTo.phoneNumber}</Text>
                            </View>
                        </View>
                    </View>
                )}

                <View style={[styles.section, styles.orderDetailsSection]}>
                    <Text style={styles.sectionHeader}>
                        ORDER DETAILS {totalPages > 1 ? `(Page ${pageIndex + 1} of ${totalPages})` : ''}
                    </Text>
                    <View style={[styles.table, styles.tableContainer]}>
                        <View style={[styles.tableRow, styles.tableHeader]}>
                            <Text style={[styles.tableCellHeader, { width: '6%' }]}>NO</Text>
                            <Text style={[styles.tableCellHeader, { width: '18%' }]}>Order ID</Text>
                            <Text style={[styles.tableCellHeader, { width: '14%' }]}>Date</Text>
                            <Text style={[styles.tableCellHeader, { width: '30%' }]}>Consignee</Text>
                            <Text style={[styles.tableCellHeader, { width: '16%' }]}>Carrier</Text>
                            <Text style={[styles.tableCellHeader, { width: '16%', textAlign: 'right', borderRightWidth: 0 }]}>Amount</Text>
                        </View>

                        {pageOrders.map((order: any, index: number) => (
                            <View key={index} style={styles.tableRow}>
                                <Text style={[styles.tableCell, { width: '6%' }]}>
                                    {startIndex + index + 1}
                                </Text>
                                <Text style={[styles.tableCell, { width: '18%' }]}>{order.orderId}</Text>
                                <Text style={[styles.tableCell, { width: '14%' }]}>{formatDate(order.orderDate)}</Text>
                                <Text style={[styles.tableCell, { width: '30%' }]}>{order.consignee}</Text>
                                <Text style={[styles.tableCell, { width: '16%' }]}>{order.carrier}</Text>
                                <Text style={[styles.tableCell, { width: '16%', textAlign: 'right', borderRightWidth: 0 }]}>
                                    {formatCurrency(order.amount)}
                                </Text>
                            </View>
                        ))}
                    </View>
                </View>

                {pageIndex === totalPages - 1 && (
                    <View style={styles.pageFooter}>
                        <View style={styles.summaryTable}>
                            <View style={styles.tableRow}>
                                <Text style={[styles.tableCell, { width: '60%', textAlign: 'left', fontWeight: 'bold' }]}>Subtotal:</Text>
                                <Text style={[styles.tableCell, { width: '40%', textAlign: 'right', borderRightWidth: 0 }]}>{formatCurrency(bill.totalAmount)}</Text>
                            </View>
                            <View style={styles.tableRow}>
                                <Text style={[styles.tableCell, { width: '60%', textAlign: 'left', fontWeight: 'bold' }]}>Freight Charge:</Text>
                                <Text style={[styles.tableCell, { width: '40%', textAlign: 'right', borderRightWidth: 0 }]}>{formatCurrency(bill.totalFreightCharge)}</Text>
                            </View>
                            <View style={[styles.tableRow, { borderBottomWidth: 0, backgroundColor: '#f5f5f5' }]}>
                                <Text style={[styles.tableCell, { width: '60%', textAlign: 'left', fontWeight: 'bold' }]}>Total Amount:</Text>
                                <Text style={[styles.tableCell, { width: '40%', textAlign: 'right', borderRightWidth: 0, fontWeight: 'bold' }]}>
                                    {formatCurrency(bill.payableAmount)}
                                </Text>
                            </View>
                        </View>
                    </View>
                )}
            </Page>
        );
    }

    return (
        <Document>
            {pages}
        </Document>
    );
};


