-- =====================================================
-- Thamarat ERP - Database Schema
-- Compatible with IPSAS, IFRS for NPO, HACT Framework
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- =====================================================
-- SECTION 1: Core Users and Authentication
-- =====================================================

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name_ar VARCHAR(100),
    first_name_en VARCHAR(100),
    last_name_ar VARCHAR(100),
    last_name_en VARCHAR(100),
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    email_verified_at TIMESTAMP,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- Roles table
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,
    name_ar VARCHAR(100),
    name_en VARCHAR(100),
    description TEXT,
    is_system_role BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Permissions table
CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(100) UNIQUE NOT NULL,
    name_ar VARCHAR(100),
    name_en VARCHAR(100),
    description TEXT,
    module VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Role permissions junction
CREATE TABLE role_permissions (
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- User roles junction
CREATE TABLE user_roles (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    assigned_by UUID REFERENCES users(id),
    PRIMARY KEY (user_id, role_id)
);

-- =====================================================
-- SECTION 2: Organization and Branches
-- =====================================================

-- Organizations
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    registration_number VARCHAR(50),
    tax_id VARCHAR(50),
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(255),
    website VARCHAR(255),
    logo_url VARCHAR(500),
    fiscal_year_start DATE,
    base_currency VARCHAR(3) DEFAULT 'YER',
    secondary_currency VARCHAR(3) DEFAULT 'USD',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Branches/Offices
CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id),
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    code VARCHAR(20) UNIQUE,
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- SECTION 3: Chart of Accounts (Compatible with IPSAS)
-- =====================================================

-- Account types
CREATE TABLE account_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,
    name_ar VARCHAR(100),
    name_en VARCHAR(100),
    category VARCHAR(20), -- 'asset', 'liability', 'equity', 'revenue', 'expense'
    normal_balance VARCHAR(10), -- 'debit', 'credit'
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Chart of Accounts
CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_type_id UUID REFERENCES account_types(id),
    parent_id UUID REFERENCES accounts(id),
    code VARCHAR(50) NOT NULL,
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    description TEXT,
    level INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    is_control_account BOOLEAN DEFAULT false,
    allows_transactions BOOLEAN DEFAULT true,
    tax_rate DECIMAL(5,2),
    fund_type VARCHAR(20), -- 'restricted', 'unrestricted', 'both'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(code)
);

-- =====================================================
-- SECTION 4: Fund Accounting
-- =====================================================

-- Donors/Funding Sources
CREATE TABLE donors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    code VARCHAR(50) UNIQUE,
    donor_type VARCHAR(50), -- 'un', 'usaid', 'echo', 'giz', 'other'
    contact_person VARCHAR(255),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),
    address TEXT,
    tax_id VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Funding Agreements/Grants
CREATE TABLE funding_agreements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    donor_id UUID REFERENCES donors(id),
    agreement_number VARCHAR(50) UNIQUE NOT NULL,
    title_ar VARCHAR(500) NOT NULL,
    title_en VARCHAR(500),
    description TEXT,
    total_amount DECIMAL(18,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reporting_frequency VARCHAR(20), -- 'monthly', 'quarterly', 'semi-annually', 'annually'
    status VARCHAR(20) DEFAULT 'active', -- 'draft', 'active', 'closed', 'terminated'
    indirect_cost_rate DECIMAL(5,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Funds
CREATE TABLE funds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    funding_agreement_id UUID REFERENCES funding_agreements(id),
    fund_number VARCHAR(50) UNIQUE NOT NULL,
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    fund_type VARCHAR(20) NOT NULL, -- 'restricted', 'unrestricted', 'purpose_restricted', 'time_restricted'
    restriction_type VARCHAR(50), -- 'donor', 'project', 'time', 'purpose'
    total_amount DECIMAL(18,2) NOT NULL,
    available_amount DECIMAL(18,2) NOT NULL,
    committed_amount DECIMAL(18,2) DEFAULT 0,
    spent_amount DECIMAL(18,2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'USD',
    start_date DATE,
    end_date DATE,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Fund Restrictions
CREATE TABLE fund_restrictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fund_id UUID REFERENCES funds(id),
    restriction_type VARCHAR(50) NOT NULL,
    description_ar TEXT,
    description_en TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- SECTION 5: Budget Management
-- =====================================================

-- Budget Years
CREATE TABLE budget_years (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    year INTEGER NOT NULL UNIQUE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Budget Versions
CREATE TABLE budget_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    budget_year_id UUID REFERENCES budget_years(id),
    version_number INTEGER NOT NULL,
    name VARCHAR(100),
    description TEXT,
    status VARCHAR(20) DEFAULT 'draft',
    is_current BOOLEAN DEFAULT false,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(budget_year_id, version_number)
);

-- Budget Lines
CREATE TABLE budget_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    budget_version_id UUID REFERENCES budget_versions(id),
    fund_id UUID REFERENCES funds(id),
    account_id UUID REFERENCES accounts(id),
    budget_line_code VARCHAR(50),
    description_ar VARCHAR(500),
    description_en VARCHAR(500),
    original_amount DECIMAL(18,2) NOT NULL,
    revised_amount DECIMAL(18,2),
    committed_amount DECIMAL(18,2) DEFAULT 0,
    actual_amount DECIMAL(18,2) DEFAULT 0,
    available_amount DECIMAL(18,2),
    currency VARCHAR(3) DEFAULT 'USD',
    period_start DATE,
    period_end DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- SECTION 6: Projects
-- =====================================================

CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_code VARCHAR(50) UNIQUE NOT NULL,
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    description TEXT,
    fund_id UUID REFERENCES funds(id),
    branch_id UUID REFERENCES branches(id),
    project_manager_id UUID REFERENCES users(id),
    start_date DATE NOT NULL,
    end_date DATE,
    total_budget DECIMAL(18,2),
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- SECTION 7: General Ledger (Double-Entry Accounting)
-- =====================================================

-- Journal Batches (for grouping entries)
CREATE TABLE journal_batches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    batch_number VARCHAR(50) UNIQUE NOT NULL,
    batch_date DATE NOT NULL,
    description_ar TEXT,
    description_en TEXT,
    source_type VARCHAR(50), -- 'manual', 'procurement', 'payroll', 'inventory', 'bank'
    source_reference VARCHAR(100),
    status VARCHAR(20) DEFAULT 'draft',
    posted_by UUID REFERENCES users(id),
    posted_at TIMESTAMP WITH TIME ZONE,
    reversal_date DATE,
    is_reversal BOOLEAN DEFAULT false,
    original_batch_id UUID REFERENCES journal_batches(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- Journal Entries
CREATE TABLE journal_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    batch_id UUID REFERENCES journal_batches(id),
    entry_number VARCHAR(50) UNIQUE NOT NULL,
    entry_date DATE NOT NULL,
    description_ar TEXT NOT NULL,
    description_en TEXT,
    account_id UUID REFERENCES accounts(id) NOT NULL,
    fund_id UUID REFERENCES funds(id),
    project_id UUID REFERENCES projects(id),
    debit_amount DECIMAL(18,2) DEFAULT 0,
    credit_amount DECIMAL(18,2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'YER',
    exchange_rate DECIMAL(18,2) DEFAULT 1,
    base_currency_amount DECIMAL(18,2),
    line_memo TEXT,
    source_type VARCHAR(50),
    source_id UUID,
    status VARCHAR(20) DEFAULT 'posted',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- =====================================================
-- SECTION 8: Procurement
-- =====================================================

-- Suppliers/Vendors
CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    contact_person VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(20),
    mobile VARCHAR(20),
    address TEXT,
    tax_id VARCHAR(50),
    bank_name VARCHAR(255),
    bank_account VARCHAR(50),
    bank_swift VARCHAR(20),
    payment_terms VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    sanctions_checked_at TIMESTAMP,
    sanctions_status VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Purchase Requisitions
CREATE TABLE purchase_requisitions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pr_number VARCHAR(50) UNIQUE NOT NULL,
    request_date DATE NOT NULL,
    requested_by UUID REFERENCES users(id),
    department VARCHAR(100),
    project_id UUID REFERENCES projects(id),
    fund_id UUID REFERENCES funds(id),
    budget_line_id UUID REFERENCES budget_lines(id),
    description TEXT,
    status VARCHAR(20) DEFAULT 'draft',
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Purchase Requisition Lines
CREATE TABLE purchase_requisition_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requisition_id UUID REFERENCES purchase_requisitions(id) ON DELETE CASCADE,
    line_number INTEGER NOT NULL,
    item_description TEXT NOT NULL,
    quantity DECIMAL(10,2),
    unit VARCHAR(20),
    estimated_unit_price DECIMAL(18,2),
    estimated_total DECIMAL(18,2),
    account_id UUID REFERENCES accounts(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Request for Quotations
CREATE TABLE request_for_quotations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rfq_number VARCHAR(50) UNIQUE NOT NULL,
    rfq_date DATE NOT NULL,
    requisition_id UUID REFERENCES purchase_requisitions(id),
    deadline DATE NOT NULL,
    evaluation_criteria JSONB,
    status VARCHAR(20) DEFAULT 'draft',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Quotations
CREATE TABLE quotations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rfq_id UUID REFERENCES request_for_quotations(id),
    supplier_id UUID REFERENCES suppliers(id),
    quotation_number VARCHAR(50) UNIQUE NOT NULL,
    quotation_date DATE,
    total_amount DECIMAL(18,2),
    currency VARCHAR(3),
    is_selected BOOLEAN DEFAULT false,
    evaluation_score DECIMAL(5,2),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Purchase Orders
CREATE TABLE purchase_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    po_number VARCHAR(50) UNIQUE NOT NULL,
    po_date DATE NOT NULL,
    supplier_id UUID REFERENCES suppliers(id),
    quotation_id UUID REFERENCES quotations(id),
    project_id UUID REFERENCES projects(id),
    fund_id UUID REFERENCES funds(id),
    delivery_date DATE,
    delivery_address TEXT,
    payment_terms VARCHAR(100),
    subtotal DECIMAL(18,2),
    tax_amount DECIMAL(18,2),
    total_amount DECIMAL(18,2),
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) DEFAULT 'draft',
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Purchase Order Lines
CREATE TABLE purchase_order_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES purchase_orders(id) ON DELETE CASCADE,
    line_number INTEGER NOT NULL,
    item_description TEXT NOT NULL,
    quantity DECIMAL(10,2),
    unit VARCHAR(20),
    unit_price DECIMAL(18,2),
    total_amount DECIMAL(18,2),
    budget_line_id UUID REFERENCES budget_lines(id),
    account_id UUID REFERENCES accounts(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Goods Received Notes
CREATE TABLE goods_received_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    grn_number VARCHAR(50) UNIQUE NOT NULL,
    grn_date DATE NOT NULL,
    po_id UUID REFERENCES purchase_orders(id),
    supplier_id UUID REFERENCES suppliers(id),
    received_by UUID REFERENCES users(id),
    warehouse_id UUID,
    status VARCHAR(20) DEFAULT 'draft',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- GRN Lines
CREATE TABLE goods_received_note_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    grn_id UUID REFERENCES goods_received_notes(id) ON DELETE CASCADE,
    po_line_id UUID REFERENCES purchase_order_lines(id),
    item_description TEXT,
    quantity_ordered DECIMAL(10,2),
    quantity_received DECIMAL(10,2),
    quantity_accepted DECIMAL(10,2),
    quantity_rejected DECIMAL(10,2),
    unit_cost DECIMAL(18,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Invoices
CREATE TABLE supplier_invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    invoice_date DATE NOT NULL,
    supplier_id UUID REFERENCES suppliers(id),
    po_id UUID REFERENCES purchase_orders(id),
    grn_id UUID REFERENCES goods_received_notes(id),
    subtotal DECIMAL(18,2),
    tax_amount DECIMAL(18,2),
    total_amount DECIMAL(18,2),
    currency VARCHAR(3),
    due_date DATE,
    payment_status VARCHAR(20) DEFAULT 'unpaid',
    invoice_file_url VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- SECTION 9: Inventory
-- =====================================================

-- Warehouses
CREATE TABLE warehouses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    location TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Item Categories
CREATE TABLE item_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50),
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    parent_id UUID REFERENCES item_categories(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Items
CREATE TABLE items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_code VARCHAR(50) UNIQUE NOT NULL,
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    category_id UUID REFERENCES item_categories(id),
    description TEXT,
    unit_of_measure VARCHAR(20),
    unit_cost DECIMAL(18,2),
    reorder_point DECIMAL(10,2),
    serial_number_enabled BOOLEAN DEFAULT false,
    expiry_tracking BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Item Serial Numbers
CREATE TABLE item_serials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID REFERENCES items(id),
    serial_number VARCHAR(100) UNIQUE NOT NULL,
    warehouse_id UUID REFERENCES warehouses(id),
    status VARCHAR(20) DEFAULT 'available',
    expiry_date DATE,
    received_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Stock Transactions
CREATE TABLE stock_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_number VARCHAR(50) UNIQUE NOT NULL,
    transaction_type VARCHAR(20) NOT NULL, -- 'receipt', 'issue', 'transfer', 'adjustment'
    transaction_date DATE NOT NULL,
    warehouse_id UUID REFERENCES warehouses(id),
    from_warehouse_id UUID REFERENCES warehouses(id),
    to_warehouse_id UUID REFERENCES warehouses(id),
    reference_type VARCHAR(50),
    reference_id UUID,
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Stock Transaction Lines
CREATE TABLE stock_transaction_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_id UUID REFERENCES stock_transactions(id) ON DELETE CASCADE,
    item_id UUID REFERENCES items(id),
    serial_id UUID REFERENCES item_serials(id),
    quantity DECIMAL(10,2),
    unit_cost DECIMAL(18,2),
    total_cost DECIMAL(18,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Current Stock (Materialized View or Table)
CREATE TABLE current_stock (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID REFERENCES items(id),
    warehouse_id UUID REFERENCES warehouses(id),
    quantity DECIMAL(10,2) DEFAULT 0,
    unit_cost DECIMAL(18,2),
    total_value DECIMAL(18,2),
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(item_id, warehouse_id)
);

-- =====================================================
-- SECTION 10: Human Resources
-- =====================================================

-- Departments
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50),
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    parent_id UUID REFERENCES departments(id),
    manager_id UUID REFERENCES users(id),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Employee Types
CREATE TABLE employee_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50),
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Employees
CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    employee_number VARCHAR(50) UNIQUE NOT NULL,
    first_name_ar VARCHAR(100) NOT NULL,
    first_name_en VARCHAR(100),
    last_name_ar VARCHAR(100) NOT NULL,
    last_name_en VARCHAR(100),
    date_of_birth DATE,
    gender VARCHAR(10),
    nationality VARCHAR(100),
    id_number VARCHAR(50),
    email VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    department_id UUID REFERENCES departments(id),
    position_ar VARCHAR(255),
    position_en VARCHAR(255),
    employee_type_id UUID REFERENCES employee_types(id),
    hire_date DATE NOT NULL,
    contract_end_date DATE,
    project_id UUID REFERENCES projects(id),
    fund_id UUID REFERENCES funds(id),
    is_active BOOLEAN DEFAULT true,
    termination_date DATE,
    bank_name VARCHAR(255),
    bank_account VARCHAR(50),
    bank_swift VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Attendance Records
CREATE TABLE attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id),
    date DATE NOT NULL,
    check_in TIME,
    check_out TIME,
    hours_worked DECIMAL(4,2),
    status VARCHAR(20) DEFAULT 'present',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Leave Types
CREATE TABLE leave_types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50),
    name_ar VARCHAR(100) NOT NULL,
    name_en VARCHAR(100),
    annual_entitlement DECIMAL(5,2),
    is_paid BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Leave Requests
CREATE TABLE leave_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id),
    leave_type_id UUID REFERENCES leave_types(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    days_requested DECIMAL(5,2),
    reason TEXT,
    status VARCHAR(20) DEFAULT 'pending',
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- SECTION 11: Payroll
-- =====================================================

-- Salary Scales
CREATE TABLE salary_scales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100),
    min_salary DECIMAL(18,2),
    max_salary DECIMAL(18,2),
    currency VARCHAR(3),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Salary Components
CREATE TABLE salary_components (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50),
    name_ar VARCHAR(100) NOT NULL,
    name_en VARCHAR(100),
    component_type VARCHAR(20) NOT NULL, -- 'earning', 'deduction', 'tax', 'insurance'
    calculation_type VARCHAR(20), -- 'fixed', 'percentage', 'formula'
    amount DECIMAL(18,2),
    percentage DECIMAL(5,2),
    is_taxable BOOLEAN DEFAULT true,
    is_insurable BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Employee Salary Structure
CREATE TABLE employee_salaries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID REFERENCES employees(id),
    basic_salary DECIMAL(18,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'YER',
    effective_from DATE NOT NULL,
    effective_to DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Employee Allowances
CREATE TABLE employee_allowances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_salary_id UUID REFERENCES employee_salaries(id),
    component_id UUID REFERENCES salary_components(id),
    amount DECIMAL(18,2) NOT NULL,
    is_taxable BOOLEAN DEFAULT true,
    effective_from DATE,
    effective_to DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Payroll Periods
CREATE TABLE payroll_periods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    period_code VARCHAR(20) UNIQUE NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'draft',
    processed_by UUID REFERENCES users(id),
    processed_at TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Payroll Runs
CREATE TABLE payroll_runs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    period_id UUID REFERENCES payroll_periods(id),
    run_number VARCHAR(50) UNIQUE NOT NULL,
    run_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'draft',
    total_gross DECIMAL(18,2),
    total_deductions DECIMAL(18,2),
    total_net DECIMAL(18,2),
    currency VARCHAR(3),
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Payroll Details
CREATE TABLE payroll_details (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payroll_run_id UUID REFERENCES payroll_runs(id),
    employee_id UUID REFERENCES employees(id),
    basic_salary DECIMAL(18,2),
    gross_salary DECIMAL(18,2),
    total_earnings DECIMAL(18,2),
    total_deductions DECIMAL(18,2),
    tax_amount DECIMAL(18,2),
    insurance_amount DECIMAL(18,2),
    net_salary DECIMAL(18,2),
    currency VARCHAR(3),
    journal_batch_id UUID REFERENCES journal_batches(id),
    status VARCHAR(20) DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Payroll Detail Lines
CREATE TABLE payroll_detail_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payroll_detail_id UUID REFERENCES payroll_detail_lines(id),
    component_id UUID REFERENCES salary_components(id),
    amount DECIMAL(18,2) NOT NULL,
    is_earning BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- SECTION 12: Fixed Assets
-- =====================================================

-- Asset Categories
CREATE TABLE asset_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50),
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    depreciation_method VARCHAR(20), -- 'straight_line', 'declining_balance'
    useful_life_years INTEGER,
    salvage_value_rate DECIMAL(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Fixed Assets
CREATE TABLE fixed_assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset_code VARCHAR(50) UNIQUE NOT NULL,
    serial_number VARCHAR(100),
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    description TEXT,
    category_id UUID REFERENCES asset_categories(id),
    fund_id UUID REFERENCES funds(id),
    project_id UUID REFERENCES projects(id),
    purchase_date DATE,
    purchase_cost DECIMAL(18,2),
    currency VARCHAR(3),
    supplier_id UUID REFERENCES suppliers(id),
    warranty_expiry DATE,
    location TEXT,
    assigned_to UUID REFERENCES employees(id),
    depreciation_method VARCHAR(20),
    useful_life_years INTEGER,
    salvage_value DECIMAL(18,2),
    accumulated_depreciation DECIMAL(18,2) DEFAULT 0,
    book_value DECIMAL(18,2),
    status VARCHAR(20) DEFAULT 'active', -- 'active', 'disposed', 'transferred', 'written_off'
    disposal_date DATE,
    disposal_value DECIMAL(18,2),
    disposal_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Asset Depreciation Schedule
CREATE TABLE asset_depreciations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset_id UUID REFERENCES fixed_assets(id),
    period_year INTEGER,
    period_month INTEGER,
    depreciation_amount DECIMAL(18,2),
    accumulated_amount DECIMAL(18,2),
    journal_batch_id UUID REFERENCES journal_batches(id),
    posted BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Asset Transfers
CREATE TABLE asset_transfers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transfer_number VARCHAR(50) UNIQUE NOT NULL,
    transfer_date DATE NOT NULL,
    asset_id UUID REFERENCES fixed_assets(id),
    from_employee_id UUID REFERENCES employees(id),
    to_employee_id UUID REFERENCES employees(id),
    from_location VARCHAR(255),
    to_location VARCHAR(255),
    reason TEXT,
    approved_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- SECTION 13: Banking
-- =====================================================

-- Bank Accounts
CREATE TABLE bank_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_number VARCHAR(50) UNIQUE NOT NULL,
    bank_name VARCHAR(255) NOT NULL,
    branch_name VARCHAR(255),
    account_name VARCHAR(255),
    account_type VARCHAR(20), -- 'checking', 'savings', 'project'
    currency VARCHAR(3) DEFAULT 'USD',
    current_balance DECIMAL(18,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Bank Transactions
CREATE TABLE bank_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_number VARCHAR(50) UNIQUE NOT NULL,
    bank_account_id UUID REFERENCES bank_accounts(id),
    transaction_date DATE NOT NULL,
    value_date DATE,
    description TEXT,
    reference_number VARCHAR(100),
    debit DECIMAL(18,2) DEFAULT 0,
    credit DECIMAL(18,2) DEFAULT 0,
    balance DECIMAL(18,2),
    transaction_type VARCHAR(20), -- 'deposit', 'withdrawal', 'transfer', 'check', 'adjustment'
    source_type VARCHAR(50),
    source_id UUID,
    is_reconciled BOOLEAN DEFAULT false,
    reconciled_at TIMESTAMP,
    reconciled_by UUID REFERENCES users(id),
    import_file VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Checks
CREATE TABLE checks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    check_number VARCHAR(50) UNIQUE NOT NULL,
    bank_account_id UUID REFERENCES bank_accounts(id),
    issue_date DATE NOT NULL,
    payee VARCHAR(255),
    amount DECIMAL(18,2) NOT NULL,
    currency VARCHAR(3),
    check_date DATE,
    status VARCHAR(20) DEFAULT 'issued', -- 'issued', 'posted', 'cancelled', 'void'
    journal_entry_id UUID REFERENCES journal_entries(id),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- SECTION 14: Document Attachments
-- =====================================================

CREATE TABLE attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type VARCHAR(50) NOT NULL, -- 'journal_entry', 'purchase_order', 'invoice', etc.
    entity_id UUID NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INTEGER,
    mime_type VARCHAR(100),
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- SECTION 15: Audit Trail (Immutable)
-- =====================================================

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(50) NOT NULL, -- 'create', 'update', 'delete', 'login', 'logout'
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    device_info JSONB,
    session_id VARCHAR(100),
    checksum VARCHAR(64), -- SHA-256 hash for integrity verification
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Transaction History (for double-entry verification)
CREATE TABLE transaction_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    transaction_hash VARCHAR(64), -- Hash of all transaction details
    previous_hash VARCHAR(64), -- Hash of previous transaction (blockchain-like)
    transaction_data JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- SECTION 16: Reporting Templates
-- =====================================================

CREATE TABLE report_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name_ar VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    donor_type VARCHAR(50), -- 'undp', 'unicef', 'usaid', 'echo', 'fcdo', 'giz', 'custom'
    template_config JSONB NOT NULL, -- Report configuration
    parameters JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Generated Reports
CREATE TABLE generated_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id UUID REFERENCES report_templates(id),
    report_number VARCHAR(50) UNIQUE NOT NULL,
    report_name VARCHAR(255),
    parameters JSONB,
    period_start DATE,
    period_end DATE,
    generated_by UUID REFERENCES users(id),
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    file_path VARCHAR(500),
    file_format VARCHAR(20), -- 'pdf', 'excel', 'csv'
    status VARCHAR(20) DEFAULT 'completed'
);

-- =====================================================
-- INDEXES
-- =====================================================

-- Performance indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_is_active ON users(is_active);

CREATE INDEX idx_accounts_code ON accounts(code);
CREATE INDEX idx_accounts_type ON accounts(account_type_id);
CREATE INDEX idx_accounts_parent ON accounts(parent_id);

CREATE INDEX idx_funds_status ON funds(status);
CREATE INDEX idx_funds_donor ON funds(funding_agreement_id);

CREATE INDEX idx_journal_batches_date ON journal_batches(batch_date);
CREATE INDEX idx_journal_batches_status ON journal_batches(status);
CREATE INDEX idx_journal_batches_source ON journal_batches(source_type, source_reference);

CREATE INDEX idx_journal_entries_date ON journal_entries(entry_date);
CREATE INDEX idx_journal_entries_account ON journal_entries(account_id);
CREATE INDEX idx_journal_entries_fund ON journal_entries(fund_id);
CREATE INDEX idx_journal_entries_project ON journal_entries(project_id);
CREATE INDEX idx_journal_entries_batch ON journal_entries(batch_id);

CREATE INDEX idx_purchase_orders_supplier ON purchase_orders(supplier_id);
CREATE INDEX idx_purchase_orders_status ON purchase_orders(status);
CREATE INDEX idx_purchase_orders_date ON purchase_orders(po_date);

CREATE INDEX idx_invoices_supplier ON supplier_invoices(supplier_id);
CREATE INDEX idx_invoices_status ON supplier_invoices(payment_status);

CREATE INDEX idx_employees_department ON employees(department_id);
CREATE INDEX idx_employees_project ON employees(project_id);
CREATE INDEX idx_employees_active ON employees(is_active);

CREATE INDEX idx_payroll_runs_period ON payroll_runs(period_id);
CREATE INDEX idx_payroll_details_employee ON payroll_details(employee_id);

CREATE INDEX idx_fixed_assets_category ON fixed_assets(category_id);
CREATE INDEX idx_fixed_assets_status ON fixed_assets(status);
CREATE INDEX idx_fixed_assets_fund ON fixed_assets(fund_id);

CREATE INDEX idx_bank_transactions_account ON bank_transactions(bank_account_id);
CREATE INDEX idx_bank_transactions_date ON bank_transactions(transaction_date);
CREATE INDEX idx_bank_transactions_reconciled ON bank_transactions(is_reconciled);

CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);

CREATE INDEX idx_transaction_history_entity ON transaction_history(entity_type, entity_id);
CREATE INDEX idx_transaction_history_created ON transaction_history(created_at DESC);

-- =====================================================
-- TRIGGERS FOR AUDIT LOGGING
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables with updated_at column
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_funds_updated_at BEFORE UPDATE ON funds FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_employees_updated_at BEFORE UPDATE ON employees FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_purchase_orders_updated_at BEFORE UPDATE ON purchase_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_fixed_assets_updated_at BEFORE UPDATE ON fixed_assets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bank_accounts_updated_at BEFORE UPDATE ON bank_accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- INITIAL DATA: Core Roles and Permissions
-- =====================================================

-- Insert Account Types
INSERT INTO account_types (name, name_ar, name_en, category, normal_balance, display_order) VALUES
('asset', 'الأصول', 'Assets', 'asset', 'debit', 1),
('liability', 'الخصوم', 'Liabilities', 'liability', 'credit', 2),
('equity', 'حقوق الملكية', 'Equity', 'equity', 'credit', 3),
('revenue', 'الإيرادات', 'Revenue', 'revenue', 'credit', 4),
('expense', 'المصروفات', 'Expenses', 'expense', 'debit', 5);

-- Insert Core Roles
INSERT INTO roles (name, name_ar, name_en, description, is_system_role) VALUES
('admin', 'مدير النظام', 'System Administrator', 'Full system access', true),
('finance_manager', 'مدير المالية', 'Finance Manager', 'Finance department manager', true),
('accountant', 'محاسب', 'Accountant', 'Accounting staff', true),
('viewer', 'مراقب', 'Viewer', 'Read-only access', true),
('auditor', 'مدقق', 'Auditor', 'Audit and compliance access', true);

-- Insert Core Permissions
INSERT INTO permissions (code, name_ar, name_en, module) VALUES
-- GL Permissions
('gl.view', 'عرض القيود المحاسبية', 'View Journal Entries', 'gl'),
('gl.create', 'إنشاء قيود محاسبية', 'Create Journal Entries', 'gl'),
('gl.edit', 'تعديل القيود المحاسبية', 'Edit Journal Entries', 'gl'),
('gl.post', 'ترحيل القيود', 'Post Journal Entries', 'gl'),
('gl.reverse', 'إلغاء القيود', 'Reverse Journal Entries', 'gl'),
-- Fund Permissions
('fund.view', 'عرض الصناديق', 'View Funds', 'fund'),
('fund.create', 'إنشاء صناديق', 'Create Funds', 'fund'),
('fund.edit', 'تعديل صناديق', 'Edit Funds', 'fund'),
-- Budget Permissions
('budget.view', 'عرض الميزانيات', 'View Budgets', 'budget'),
('budget.create', 'إنشاء ميزانيات', 'Create Budgets', 'budget'),
('budget.approve', 'اعتماد ميزانيات', 'Approve Budgets', 'budget'),
-- Procurement Permissions
('procurement.view', 'عرض المشتريات', 'View Procurement', 'procure'),
('procurement.create', 'إنشاء مشتريات', 'Create Procurement', 'procure'),
('procurement.approve', 'اعتماد مشتريات', 'Approve Procurement', 'procure'),
-- Inventory Permissions
('inventory.view', 'عرض المخازن', 'View Inventory', 'inventory'),
('inventory.receive', 'استلام بضائع', 'Receive Goods', 'inventory'),
('inventory.issue', 'صرف بضائع', 'Issue Goods', 'inventory'),
-- HR Permissions
('hr.view', 'عرض الموظفين', 'View Employees', 'hr'),
('hr.create', 'إضافة موظفين', 'Create Employees', 'hr'),
('hr.edit', 'تعديل بيانات الموظفين', 'Edit Employees', 'hr'),
-- Payroll Permissions
('payroll.view', 'عرض الرواتب', 'View Payroll', 'payroll'),
('payroll.process', 'معالجة الرواتب', 'Process Payroll', 'payroll'),
('payroll.approve', 'اعتماد الرواتب', 'Approve Payroll', 'payroll'),
-- Asset Permissions
('asset.view', 'عرض الأصول', 'View Assets', 'asset'),
('asset.create', 'إضافة أصول', 'Create Assets', 'asset'),
('asset.dispose', 'التخلص من أصول', 'Dispose Assets', 'asset'),
-- Reporting Permissions
('report.view', 'عرض التقارير', 'View Reports', 'report'),
('report.generate', 'إنشاء تقارير', 'Generate Reports', 'report'),
('report.export', 'تصدير تقارير', 'Export Reports', 'report'),
-- Admin Permissions
('admin.users', 'إدارة المستخدمين', 'Manage Users', 'admin'),
('admin.roles', 'إدارة الصلاحيات', 'Manage Roles', 'admin'),
('admin.settings', 'إعدادات النظام', 'System Settings', 'admin');

-- Assign permissions to Admin role
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p WHERE r.name = 'admin';

-- Assign basic permissions to Viewer role
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.name = 'viewer' 
AND p.code IN ('gl.view', 'fund.view', 'budget.view', 'procurement.view', 
               'inventory.view', 'hr.view', 'payroll.view', 'asset.view', 'report.view');
