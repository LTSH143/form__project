import express from 'express';
import mysql from 'mysql2';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '123456',
    database: 'form_db'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
    } else {
        console.log('Database connected successfully');
    }
});
app.get('/api/items', (req, res) => {
    db.query(
        `SELECT 
            items.id AS item_id, 
            items.name_of_item, 
            items.description_of_damage,
            items.if_packed_was_box_damaged,
            items.purchase_date_or_age, 
            items.approx_weight,
            items.purchase_amount, 
            items.replacement_cost,
            items.quantity,
            items.total_claim_amount,
            person_info.id AS person_id, 
            person_info.firstname, 
            person_info.phone, 
            person_info.email
        FROM items
        LEFT JOIN person_info ON items.id = person_info.item_id`,
        (err, results) => {
            if (err) {
                console.error('GET error:', err);
                return res.status(500).send({ message: 'Error fetching data' });
            }
            res.json(results);
        }
    );
});
app.put('/api/items/:id', (req, res) => {
    const { id } = req.params;
    const { field, value } = req.body;

    console.log('Updating item:', id, 'Field:', field, 'Value:', value);
    const allowedFields = [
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

    if (!allowedFields.includes(field)) {
        return res.status(400).send({ message: 'Invalid field name' });
    }

    db.query(
        `UPDATE items SET ${field} = ? WHERE id = ?`,
        [value, id],
        (err, result) => {
            if (err) {
                console.error('MySQL error:', err);
                return res.status(500).send({ message: 'Error updating item', error: err.message });
            }
            console.log('Update successful:', result);
            res.json({ message: 'Item updated successfully' });
        }
    );
});
app.put('/api/person/:id', (req, res) => {
    const { id } = req.params;
    const { field, value } = req.body;

    console.log('Updating person:', id, 'Field:', field, 'Value:', value);

    const allowedFields = ['firstname', 'phone', 'email'];

    if (!allowedFields.includes(field)) {
        return res.status(400).send({ message: 'Invalid field name' });
    }

    db.query(
        `UPDATE person_info SET ${field} = ? WHERE id = ?`,
        [value, id],
        (err, result) => {
            if (err) {
                console.error('MySQL error:', err);
                return res.status(500).send({ message: 'Error updating person', error: err.message });
            }
            console.log('Update successful:', result);
            res.json({ message: 'Person updated successfully' });
        }
    );
});

app.post('/api/form', (req, res) => {
    const { firstname, phone, email, item_id } = req.body;
    const finalItemId  = item_id || 1;
    db.query(
        'INSERT INTO person_info (firstname, phone, email, item_id) VALUES (?, ?, ?, ?)',
        [firstname, phone, email, finalItemId],
        (err) => {
            if (err) {
                console.error('MySQL error:', err);
                return res.status(500).send({ message: 'Error adding person' });
            }
            res.json({ message: 'User registered' });
        }
    );
});

app.delete('/api/items/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM person_info WHERE item_id = ?', [id], (err) => {
        if (err) {
            console.error('MySQL error:', err);
            return res.status(500).send({ message: 'Error deleting person' });
        }
        db.query('DELETE FROM items WHERE id = ?', [id], (err) => {
            if (err) {
                console.error('MySQL error:', err);
                return res.status(500).send({ message: 'Error deleting item' });
            }
            res.json({ message: 'Item deleted successfully' });
        });
    });
});

app.listen(5000, () => console.log('Server running on port 5000'));
