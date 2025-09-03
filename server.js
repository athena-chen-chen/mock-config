const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());            // not strictly needed for VSCode extension, but harmless
app.use(express.json());

// In-memory store (reset on restart)
const store = {
  demo: {
    templates: {
      employeeForm: {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "title": "employeeForm",
        "type": "object",
        "properties": { "firstName": { "type": "string", "title": "First name" } },
        "required": ["firstName"]
      }
    }
  }
};

// GET list of template IDs
app.get('/tenants/:tenant/templates', (req, res) => {
  const t = req.params.tenant;
  const tenant = store[t];
  if (!tenant) return res.json([]);
  res.json(Object.keys(tenant.templates || {}));
});

// GET template JSON by ID
app.get('/tenants/:tenant/templates/:id', (req, res) => {
  const { tenant, id } = req.params;
  const tpl = store[tenant]?.templates?.[id];
  if (!tpl) return res.status(404).json({ error: 'Not found' });
  res.json(tpl);
});

// PUT upsert template JSON by ID
app.put('/tenants/:tenant/templates/:id', (req, res) => {
  const { tenant, id } = req.params;
  const body = req.body;
  if (typeof body !== 'object' || body === null) {
    return res.status(400).json({ error: 'Body must be JSON' });
  }
  store[tenant] = store[tenant] || { templates: {} };
  store[tenant].templates[id] = body;
  res.status(200).json({ ok: true });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Mock config API listening on http://localhost:${port}`));
