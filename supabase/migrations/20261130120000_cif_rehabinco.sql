-- El CIF de Rehabinco pasa de B22834005 a B23834005 en los documentos ya guardados.

update public.empresa_facturacion
set nif = 'B23834005'
where replace(upper(nif), ' ', '') = 'B22834005';

update public.emisores_presupuesto
set nif = 'B23834005'
where replace(upper(nif), ' ', '') = 'B22834005';

update public.hojas_encargo_honorarios
set clausulas_personalizadas = replace(clausulas_personalizadas::text, 'B22834005', 'B23834005')::jsonb
where clausulas_personalizadas::text like '%B22834005%';

update public.papelera_items
set snapshot = replace(snapshot::text, 'B22834005', 'B23834005')::jsonb
where snapshot::text like '%B22834005%';
