'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const source = fs.readFileSync(
  path.join(__dirname, '..', 'ProjectService.js'),
  'utf8'
);

function buildService() {
  let informationTypeReads = 0;
  let projectInformationReads = 0;
  const user = { ID: 'user-1', TenantID: 'tenant-1', DepartmentID: 'dept-1' };
  const projects = [
    {
      ID: 'project-1',
      TenantID: 'tenant-1',
      CreatedBy: 'user-1',
      ProjectCode: 'P-100',
      Title: 'Tracking sample',
      WorkflowID: 'workflow-1',
      CurrentStepID: 'step-2',
      Status: 'ACTIVE',
      Quantity: 24,
      CreatedAt: '2026-12-01T08:00:00.000Z',
      UpdatedAt: '2026-12-10T09:30:00.000Z'
    },
    {
      ID: 'project-foreign',
      TenantID: 'tenant-2',
      CreatedBy: 'user-2',
      ProjectCode: 'P-200',
      Title: 'Other tenant'
    }
  ];
  const context = {
    AccessControlService: {
      getCurrentUser: () => user,
      isAdmin: () => false
    },
    PermissionService: {
      hasPermission: () => true
    },
    ProjectRepository: {
      getAll: () => projects
    },
    ProjectStatusService: {
      _getRows_: () => [
        { ID: 'status-1', TenantID: 'tenant-1', Code: 'ACTIVE', Name: 'فعال', Status: 'ACTIVE' }
      ]
    },
    WorkflowStepRepository: {
      getAll: () => [
        { ID: 'step-2', TenantID: 'tenant-1', WorkflowID: 'workflow-1', Name: 'دوخت', Status: 'ACTIVE' }
      ]
    },
    InformationTypeRepository: {
      findByTenant: () => {
        informationTypeReads++;
        throw new Error('tracking view must not load information types');
      }
    },
    ProjectInformationRepository: {
      getAll: () => {
        projectInformationReads++;
        throw new Error('tracking view must not load project information rows');
      }
    },
    Response: {
      success: data => ({ success: true, data })
    }
  };
  vm.runInNewContext(source + '\nthis.__ProjectService = ProjectService;', context);
  return {
    service: context.__ProjectService,
    getReadCounts: () => ({ informationTypeReads, projectInformationReads })
  };
}

test('tracking projection returns only tenant-visible core project data', () => {
  const fixture = buildService();
  const response = fixture.service.list({ view: 'tracking' });
  const result = JSON.parse(JSON.stringify(response.data));

  assert.equal(result.length, 1);
  assert.equal(result[0].ID, 'project-1');
  assert.equal(result[0].CurrentStepName, 'دوخت');
  assert.equal(result[0].OverallStatusName, 'فعال');
  assert.equal(result[0].UpdatedAt, '2026-12-10T09:30:00.000Z');
  assert.equal(Object.prototype.hasOwnProperty.call(result[0], 'CardInformation'), false);
  assert.deepEqual(fixture.getReadCounts(), {
    informationTypeReads: 0,
    projectInformationReads: 0
  });
});

test('tracking projection preserves the default full project-list behavior', () => {
  const fixture = buildService();
  assert.throws(
    () => fixture.service.list({}),
    /tracking view must not load information types/
  );
  assert.equal(fixture.getReadCounts().informationTypeReads, 1);
});
