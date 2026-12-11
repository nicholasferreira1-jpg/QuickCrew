const { Business, Job } = require('../models');
const { createJob, getJobsForOwner } = require('../services/jobService');

describe('jobService edge cases', () => {
    afterEach(() => jest.restoreAllMocks());

    test('createJob refuses an owner without a business profile', async () => {
        jest.spyOn(Business, 'findOne').mockResolvedValue(null);

        await expect(createJob({ title: 'Move' }, 99)).rejects.toMatchObject({
            status: 400,
            message: 'Create a business profile before posting jobs.',
        });
    });

    test('createJob returns every validation problem', async () => {
        jest.spyOn(Business, 'findOne').mockResolvedValue({ id: 1, name: 'Fast Movers' });

        const error = await createJob({}, 1).catch(err => err);

        expect(error.status).toBe(400);
        expect(error.message).toBe('Invalid job data');
        expect(error.details.length).toBeGreaterThan(0);
    });

    test('getJobsForOwner returns an empty list without a business', async () => {
        jest.spyOn(Business, 'findOne').mockResolvedValue(null);

        expect(await getJobsForOwner(99)).toEqual([]);
    });

    test('getJobsForOwner only shows phone numbers of approved workers', async () => {
        jest.spyOn(Business, 'findOne').mockResolvedValue({ id: 1 });
        jest.spyOn(Job, 'findAll').mockResolvedValue([{
            toJSON: () => ({
                id: 1,
                title: 'Apartment move',
                spotsNeeded: 2,
                status: 'Pending Approval',
                claims: [
                    { id: 1, workerId: 5, status: 'approved', worker: { id: 5, name: 'Maria', phone: '503-555-1234' } },
                    { id: 2, workerId: 6, status: 'pending', worker: { id: 6, name: 'James', phone: '503-555-9999' } },
                ],
            }),
        }]);

        const [job] = await getJobsForOwner(1);

        expect(job.claims[0].worker.phone).toBe('503-555-1234');
        expect(job.claims[1].worker.phone).toBeUndefined();
    });
});