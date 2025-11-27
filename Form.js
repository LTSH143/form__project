import React, { useState } from 'react';
import axios from 'axios';
import { Form, Button, Container, Alert } from 'react-bootstrap';

const UserForm = () => {
    const [firstname, setFirstname] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [variant, setVariant] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setVariant('');
        try {
            await axios.post('http://localhost:5000/api/form', {
                firstname,
                phone,
                email,
                item_id: 1
            });
            setMessage('Successfully Submitted!');
            setVariant('success');
            setFirstname('');
            setPhone('');
            setEmail('');
        } catch (err) {
            setMessage(err.response?.data?.message || 'Error submitting!');
            setVariant('danger');
        }
    };

    return (
        <Container style={{ maxWidth: '400px', marginTop: '40px' }}>
            <h4>Add Person Info</h4>
            {message && <Alert variant={variant}>{message}</Alert>}
            <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                    <Form.Control 
                        type="text" 
                        value={firstname} 
                        placeholder="First Name" 
                        onChange={e => setFirstname(e.target.value)} 
                        required 
                    />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Control 
                        type="tel" 
                        value={phone}
                        placeholder="Phone (123-456-7890)" 
                        onChange={e => setPhone(e.target.value)} 
                        required 
                    />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Control 
                        type="email" 
                        value={email} 
                        onChange={e => setEmail(e.target.value)} 
                        placeholder="Enter email" 
                        required 
                    />
                </Form.Group>
                <Button variant="primary" type="submit" style={{ width: '100%' }}>
                    Submit
                </Button>
            </Form>
        </Container>
    );
};

export default UserForm;
