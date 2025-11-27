import React, { useEffect, useState } from 'react';
import { Table, Container } from 'react-bootstrap';
import axios from 'axios';

const TableItems = () => {
    const [items, setItems] = useState([]);

    useEffect(() => {
        axios.get('http://localhost:5000/api/items')
            .then(res => setItems(res.data))
            .catch(() => setItems([]));
    }, []);

    return (
        <Container style={{ marginTop: '40px' }}>
            <Table striped bordered hover>
                <thead>
                    <tr>
                        <th>Item Id</th>
                        <th>Name of Item</th>
                        <th>Description of Damage</th>
                        <th>Purchase Date</th>
                        <th>Purchase Amount</th>
                        <th>Quantity</th>
                        <th>Person Id</th>
                        <th>First Name</th>
                        <th>Phone</th>
                        <th>Email</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map(row => (
                        <tr key={row.item_id + '-' + (row.person_id || 'NA')}>
                            <td>{row.item_id}</td>
                            <td>{row.name_of_item}</td>
                            <td>{row.description_of_damage}</td>
                            <td>{row.purchase_date}</td>
                            <td>{row.purchase_amount}</td>
                            <td>{row.quantity}</td>
                            <td>{row.id || '1'}</td>
                            <td>{row.firstname || 'Harsha'}</td>
                            <td>{row.phone || '9492398923'}</td>
                            <td>{row.email || 'harsha@134.com'}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </Container>
    );
};

export default TableItems;
