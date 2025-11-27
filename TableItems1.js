import React, { useEffect, useState } from 'react';
import { Table, Container, Form, Button } from 'react-bootstrap';
import axios from 'axios';

const TableItems = () => {
    const [items, setItems] = useState([]);
    const [editingCells, setEditingCells] = useState({});  
    const [editValues, setEditValues] = useState({});      
    const defaultValues = {
        name_of_item: 'New Item',
        description_of_damage: 'No damage',
        if_packed_was_box_damaged: 'No',
        purchase_date_or_age: '2025-01-01',
        approx_weight: 0,
        purchase_amount: 0.00,
        replacement_cost: 0.00,
        quantity: 1,
        total_claim_amount: 0.00,
        firstname: 'Sri Charan',
        phone: '9874440293',
        email: 'charan@1434.com'
    };
    useEffect(() => {
        fetchItems();
    }, []);
    const fetchItems = () => {
        axios.get('http://localhost:5000/api/items')
            .then(res => setItems(res.data))
            .catch(err => {
                console.error('Fetch error:', err);
                setItems([]);
            });
    };
    const getCellKey = (rowIndex, field) => `${rowIndex}-${field}`;

    const handleDoubleClick = (rowIndex, field, value) => {
        const cellKey = getCellKey(rowIndex, field);
        const currentValue = value !== null && value !== undefined && value !== ''
            ? String(value)
            : String(defaultValues[field]);
        setEditingCells(prev => ({ ...prev, [cellKey]: true }));
        setEditValues(prev => ({ ...prev, [cellKey]: currentValue }));
    };
    const handleChange = (e, cellKey) => {
        setEditValues(prev => ({ ...prev, [cellKey]: e.target.value }));
    };

    const handleCancel = (cellKey) => {
        setEditingCells(prev => {
            const newState = { ...prev };
            delete newState[cellKey];
            return newState;
        });
        setEditValues(prev => {
            const newState = { ...prev };
            delete newState[cellKey];
            return newState;
        });
    };
    const handleCancelAll = () => {
        setEditingCells({});
        setEditValues({});
    };
    const handleSave = async (row, rowIndex, field) => {
        const cellKey = getCellKey(rowIndex, field);
        const value = editValues[cellKey];

        const itemFields = [
            'name_of_item',
            'description_of_damage',
            'if_packed_was_box_damaged',
            'purchase_date_or_age',
            'approx_weight',
            'purchase_amount',
            'replacement_cost',
            'quantity',
            'total_claim_amount'
        ];
        const personFields = ['firstname', 'phone', 'email'];
        try {
            if (itemFields.includes(field)) {
                await axios.put(`http://localhost:5000/api/items/${row.item_id}`, {
                    field: field,
                    value: value
                });
            } else if (personFields.includes(field) && row.person_id) {
                await axios.put(`http://localhost:5000/api/person/${row.person_id}`, {
                    field: field,
                    value: value
                });
            }            
            const updatedItems = items.map((item, index) => {
                if (index === rowIndex) {
                    return { ...item, [field]: value };
                }
                return item;
            });
            setItems(updatedItems);
            handleCancel(cellKey);
            console.log('Save successful!');

        } catch (err) {
            console.error('Error saving:', err.response?.data || err.message);
            alert('Error saving: ' + (err.response?.data?.message || err.message));
        }
    };


    const handleSaveAll = async () => {
        const saves = Object.keys(editingCells).map(cellKey => {
            const [rowIndex, field] = cellKey.split('-');
            const row = items[parseInt(rowIndex)];
            return handleSave(row, parseInt(rowIndex), field);
        });

        await Promise.all(saves);
    };

    const handleKeyDown = (e, row, rowIndex, field) => {
        if (e.key === 'Enter') {
            handleSave(row, rowIndex, field);
        } else if (e.key === 'Escape') {
            const cellKey = getCellKey(rowIndex, field);
            handleCancel(cellKey);
        }
    };

    const handleDelete = async (itemId) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await axios.delete(`http://localhost:5000/api/items/${itemId}`);
                fetchItems();
                handleCancelAll();
            } catch (err) {
                console.error('Error deleting:', err);
                alert('Error deleting item');
            }
        }
    };

    const renderCell = (row, rowIndex, field, value) => {
        const cellKey = getCellKey(rowIndex, field);
        const isEditing = editingCells[cellKey];
        if (isEditing) {
            return (
                <Form.Control
                    type="text"
                    value={editValues[cellKey]}
                    onChange={(e) => handleChange(e, cellKey)}
                    onKeyDown={(e) => handleKeyDown(e, row, rowIndex, field)}
                    autoFocus
                    size="sm"
                    style={{ minWidth: '80px' }}
                />
            );
        }
        let displayValue = value;
        if (displayValue === null || displayValue === undefined || displayValue === '') {
            displayValue = defaultValues[field];
        }
        if (field === 'purchase_date_or_age' && displayValue) {
            displayValue = new Date(displayValue).toLocaleDateString();
        }       
        if (['purchase_amount', 'replacement_cost', 'total_claim_amount'].includes(field)) {
            displayValue = `₹${Number(displayValue).toFixed(2)}`;
        }
        if (field === 'approx_weight') {
            displayValue = `${displayValue} kg`;
        }
        return (
            <span
                onDoubleClick={() => handleDoubleClick(rowIndex, field, value)}
                style={{ cursor: 'pointer', display: 'block', minHeight: '20px' }}
            >
                {displayValue}
            </span>
        );
    };
    const hasEditingCells = Object.keys(editingCells).length > 0;

    return (
        <Container fluid style={{ marginTop: '40px' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4>
                    Items Table
                </h4>
                {hasEditingCells && (
                    <div className="gap-2 d-flex">
                        <Button
                            size="sm"
                            variant="success"
                            onClick={handleSaveAll}
                        >
                            Save 
                        </Button>
                        <Button
                            size="sm"
                            variant="warning"
                            onClick={handleCancelAll}
                        >
                            Cancel 
                        </Button>
                    </div>
                )}
            </div>

            <Table striped bordered hover responsive size="sm">
                <thead className="table">
                    <tr>
                        <th>Name of Item</th>
                        <th>Description</th>
                        <th>Box Damaged</th>
                        <th>Purchase Date</th>
                        <th>Weight</th>
                        <th>Purchase Amt</th>
                        <th>Replacement</th>
                        <th>Qty</th>
                        <th>Total Claim</th>
                        <th>First Name</th>
                        <th>Phone</th>
                        <th>Email</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {items.length === 0 ? (
                        <tr>
                            <td colSpan="13" className="text-center">No data found</td>
                        </tr>
                    ) : (
                        items.map((row, rowIndex) => (
                            <tr key={row.item_id}>
                                <td>{renderCell(row, rowIndex, 'name_of_item', row.name_of_item)}</td>
                                <td>{renderCell(row, rowIndex, 'description_of_damage', row.description_of_damage)}</td>
                                <td>{renderCell(row, rowIndex, 'if_packed_was_box_damaged', row.if_packed_was_box_damaged)}</td>
                                <td>{renderCell(row, rowIndex, 'purchase_date_or_age', row.purchase_date_or_age)}</td>
                                <td>{renderCell(row, rowIndex, 'approx_weight', row.approx_weight)}</td>
                                <td>{renderCell(row, rowIndex, 'purchase_amount', row.purchase_amount)}</td>
                                <td>{renderCell(row, rowIndex, 'replacement_cost', row.replacement_cost)}</td>
                                <td>{renderCell(row, rowIndex, 'quantity', row.quantity)}</td>
                                <td>{renderCell(row, rowIndex, 'total_claim_amount', row.total_claim_amount)}</td>
                                <td>{renderCell(row, rowIndex, 'firstname', row.firstname)}</td>
                                <td>{renderCell(row, rowIndex, 'phone', row.phone)}</td>
                                <td>{renderCell(row, rowIndex, 'email', row.email)}</td>
                                <td>
                                    <div className="d-flex gap-2">
                                        <Button
                                            size="sm"
                                            variant="danger"
                                            onClick={() => handleDelete(row.item_id)}
                                        >
                                            Delete
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </Table>
        </Container>
    );
};

export default TableItems;
