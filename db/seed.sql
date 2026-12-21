-- Sample records so the portal is demonstrable immediately.
INSERT INTO employees (staff_id, full_name, email, phone, address, marital_status, id_type, id_code, status, job_title, department, recruitment, appointment, payroll, next_of_kin, emergency, leave_balance) VALUES
('DDM-2024-084','Adewale Johnson','a.johnson@diasporadigitalmedia.com','+234 803 123 4567','14 Adeniyi Jones Avenue, Ikeja, Lagos','Married','National ID (NIN)','48291048291','Active','Senior Content Producer','Content & Editorial',
 '{"application_date":"2022-01-10","channel":"LinkedIn","interview_notes":"Strong portfolio in digital storytelling. Recommended by panel.","hired_date":"2022-03-01"}',
 '{"date":"2022-03-01","job_title":"Senior Content Producer","department":"Content & Editorial","contract_type":"Full-time Permanent"}',
 '{"basic_salary":"850000","currency":"NGN","structure":"Monthly: Basic + Housing + Transport","bank_name":"GTBank","account_name":"Adewale Johnson","account_number":"0123456789","payment_method":"Bank transfer"}',
 '{"name":"Sarah Johnson","relationship":"Spouse","phone":"+234 802 999 8888","email":"sarah.j@example.com","address":"14 Adeniyi Jones Avenue, Ikeja, Lagos"}',
 '{"name":"Dr. Kunle Johnson","relationship":"Brother","phone":"+234 805 444 2211","alternate":"+234 809 111 2233"}', 12),
('DDM-2023-051','Chiamaka Okafor','c.okafor@diasporadigitalmedia.com','+234 806 555 7812','7 Admiralty Way, Lekki Phase 1, Lagos','Single','International Passport','A09876543','On Leave','Social Media Manager','Digital Marketing',
 '{"application_date":"2023-04-02","channel":"Referral","interview_notes":"Excellent campaign metrics.","hired_date":"2023-05-15"}',
 '{"date":"2023-05-15","job_title":"Social Media Manager","department":"Digital Marketing","contract_type":"Full-time Permanent"}',
 '{"basic_salary":"620000","currency":"NGN","structure":"Monthly: Basic + Housing + Transport","bank_name":"Access Bank","account_name":"Chiamaka Okafor","account_number":"0987654321","payment_method":"Bank transfer"}',
 '{"name":"Ngozi Okafor","relationship":"Mother","phone":"+234 803 222 1100","email":"","address":"Enugu"}',
 '{"name":"Emeka Okafor","relationship":"Brother","phone":"+234 807 333 4455","alternate":""}', 6),
('DDM-2021-017','Tunde Bakare','t.bakare@diasporadigitalmedia.com','+234 809 777 1234','22 Allen Avenue, Ikeja, Lagos','Married','Voter Card','90F5B1234567','Resigned','Video Editor','Production',
 '{"application_date":"2021-02-01","channel":"Job board","interview_notes":"","hired_date":"2021-03-01"}',
 '{"date":"2021-03-01","job_title":"Video Editor","department":"Production","contract_type":"Full-time Permanent"}',
 '{"basic_salary":"480000","currency":"NGN","structure":"Monthly","bank_name":"Zenith Bank","account_name":"Tunde Bakare","account_number":"1122334455","payment_method":"Bank transfer"}',
 '{"name":"Funmi Bakare","relationship":"Spouse","phone":"+234 802 111 0000","email":"","address":"Ikeja"}',
 '{"name":"Funmi Bakare","relationship":"Spouse","phone":"+234 802 111 0000","alternate":""}', 0)
ON CONFLICT (staff_id) DO NOTHING;

UPDATE employees SET exit_record='{"type":"Resigned","date":"2026-09-30","reason":"Relocated abroad"}', archived=true WHERE staff_id='DDM-2021-017';

INSERT INTO qualifications (employee_id,title,institution,year,verified)
SELECT id,'M.Sc. Digital Media','University of Lagos',2019,true FROM employees WHERE staff_id='DDM-2024-084' UNION ALL
SELECT id,'B.Sc. Mass Communication','University of Ibadan',2015,true FROM employees WHERE staff_id='DDM-2024-084' UNION ALL
SELECT id,'B.A. English','University of Nigeria, Nsukka',2018,true FROM employees WHERE staff_id='DDM-2023-051';

INSERT INTO trainings (employee_id,title,provider,completed_on)
SELECT id,'Advanced Digital Leadership','Lagos Business School',DATE '2024-06-20' FROM employees WHERE staff_id='DDM-2024-084' UNION ALL
SELECT id,'Meta Social Media Marketing','Meta Blueprint',DATE '2024-02-11' FROM employees WHERE staff_id='DDM-2023-051';

INSERT INTO leave_records (employee_id,leave_type,start_date,end_date,days,status,notes)
SELECT id,'Annual',DATE '2026-08-04',DATE '2026-08-11',8,'Approved','Family vacation' FROM employees WHERE staff_id='DDM-2024-084' UNION ALL
SELECT id,'Medical',DATE '2026-12-15',DATE '2026-12-30',14,'Approved','Post-surgery recovery' FROM employees WHERE staff_id='DDM-2023-051';

INSERT INTO performance_reviews (employee_id,review_date,rating,reviewer,comments)
SELECT id,DATE '2025-12-15','Exceeds Expectations','Head of Content','Led the diaspora documentary series.' FROM employees WHERE staff_id='DDM-2024-084' UNION ALL
SELECT id,DATE '2025-12-15','Meets Expectations','Head of Marketing','Grew followers 40%.' FROM employees WHERE staff_id='DDM-2023-051';

INSERT INTO activity_log (employee_id, actor, action) SELECT id, 'System', 'Record imported' FROM employees;
