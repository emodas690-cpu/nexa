"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const server_1 = require("../server");
jest.setTimeout(20000);
describe('Knowledge endpoints', () => {
    let token = null;
    let createdId = null;
    it('registers a test user', async () => {
        const email = `test+jest+${Date.now()}@nexa.local`;
        const res = await (0, supertest_1.default)(server_1.app)
            .post('/api/auth/register')
            .send({ businessName: 'Test Business', email, password: 'TestPass123!' })
            .set('Accept', 'application/json');
        expect(res.status).toBe(201);
        expect(res.body.token).toBeDefined();
        token = res.body.token;
    });
    it('uploads a document', async () => {
        if (!token)
            throw new Error('no token');
        const filePath = path_1.default.join(__dirname, '..', '..', 'apps', 'web-admin', 'test-files', 'sample.pdf');
        if (!fs_1.default.existsSync(filePath))
            throw new Error('sample file not found: ' + filePath);
        const res = await (0, supertest_1.default)(server_1.app)
            .post('/api/knowledge/upload')
            .set('Authorization', `Bearer ${token}`)
            .attach('file', filePath)
            .field('title', 'Jest Upload')
            .field('type', 'Manual')
            .field('status', 'Publicado')
            .field('notes', 'uploaded by jest');
        expect(res.status).toBe(201);
        expect(res.body.id).toBeDefined();
        expect(res.body.url).toBeDefined();
        createdId = res.body.id;
    });
    it('lists uploaded documents', async () => {
        if (!token)
            throw new Error('no token');
        const res = await (0, supertest_1.default)(server_1.app).get('/api/knowledge?page=1&pageSize=10').set('Authorization', `Bearer ${token}`);
        expect(res.status).toBe(200);
        expect(res.body.items).toBeDefined();
        const found = res.body.items.find((i) => i.id === createdId);
        expect(found).toBeTruthy();
    });
    it('can get signed url for document', async () => {
        if (!token || !createdId)
            throw new Error('missing');
        const res = await (0, supertest_1.default)(server_1.app).get(`/api/knowledge/${createdId}/signed`).set('Authorization', `Bearer ${token}`);
        expect(res.status).toBe(200);
        expect(res.body.url).toBeDefined();
    });
    it('deletes the document', async () => {
        if (!token || !createdId)
            throw new Error('missing');
        const res = await (0, supertest_1.default)(server_1.app).delete(`/api/knowledge/${createdId}`).set('Authorization', `Bearer ${token}`);
        expect(res.status).toBe(204);
    });
});
