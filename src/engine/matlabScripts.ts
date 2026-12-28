export interface MatlabScriptFile {
  id: string;
  filename: string;
  title: string;
  code: string;
}

export const MATLAB_SCRIPTS: MatlabScriptFile[] = [
  {
    id: 'bisection_stop_time',
    filename: 'BisectionMethod.m',
    title: 'Bisection Method',
    code: `clear; clc; close all;
v0 = 20; d_brake = 4; d_target = 35;
f = @(t) v0*t - 0.5*d_brake*t.^2 - d_target;
a = 0; b = 5; e = 1e-4; n = 50;

for i = 1:n
    c = (a + b) / 2;
    if abs(f(c)) < e || abs(b - a) < e
        break;
    end
    if f(a) * f(c) < 0
        b = c;
    else
        a = c;
    end
end
fprintf('Root = %.6f found in %d iterations\\n', c, i);

t = linspace(0, 5, 200);
dist = v0*t - 0.5*d_brake*t.^2;
plot(t, dist, 'b', 'LineWidth', 1.5); hold on;
yline(d_target, 'k--');
plot(c, d_target, 'ro', 'MarkerFaceColor', 'r');
xlabel('Time (s)'); ylabel('Distance (m)');
title('Bisection Method - Car Distance vs Time');
grid on; hold off;`,
  },
  {
    id: 'fixed_point_stop_time',
    filename: 'FixedPointMethod.m',
    title: 'Fixed Point Iteration',
    code: `clear; clc; close all;
v0 = 20; d_brake = 4; d_target = 35;
g = @(t) (d_target + 0.5*d_brake*t.^2) / v0;
t0 = 1; e = 1e-4; n = 50;

for i = 1:n
    t_new = g(t0);
    if abs(t_new - t0) < e
        break;
    end
    t0 = t_new;
end
fprintf('Root = %.6f found in %d iterations\\n', t_new, i);

t = linspace(0, 5, 200);
dist = v0*t - 0.5*d_brake*t.^2;
plot(t, dist, 'b', 'LineWidth', 1.5); hold on;
yline(d_target, 'k--');
plot(t_new, d_target, 'ro', 'MarkerFaceColor', 'r');
xlabel('Time (s)'); ylabel('Distance (m)');
title('Fixed-Point Iteration - Car Distance vs Time');
grid on; hold off;`,
  },
  {
    id: 'newton_stop_time',
    filename: 'NewtonRaphsonMethod.m',
    title: 'Newton Raphson Method',
    code: `clear; clc; close all;
v0 = 20; d_brake = 4; d_target = 35;
f = @(t) v0*t - 0.5*d_brake*t.^2 - d_target;
df = @(t) v0 - d_brake*t;
t0 = 1; e = 1e-4; n = 50;

for i = 1:n
    t_new = t0 - f(t0) / df(t0);
    fprintf('Iteration %d: t = %.6f, f(t) = %.6f\\n', i, t_new, f(t_new));
    if abs(t_new - t0) < e
        fprintf('Root found at t = %.6f after %d iterations\\n', t_new, i);
        break;
    end
    t0 = t_new;
end

t = linspace(0, 5, 200);
dist = v0*t - 0.5*d_brake*t.^2;
plot(t, dist, 'b', 'LineWidth', 1.5); hold on;
yline(d_target, 'k--');
plot(t_new, d_target, 'ro', 'MarkerFaceColor', 'r');
xlabel('Time (s)'); ylabel('Distance (m)');
title('Newton-Raphson Method - Car Distance vs Time');
grid on; hold off;`,
  },
  {
    id: 'secant_stop_time',
    filename: 'SecantMethod.m',
    title: 'Secant Method',
    code: `clear; clc; close all;
v0 = 20; d_brake = 4; d_target = 35;
f = @(t) v0*t - 0.5*d_brake*t.^2 - d_target;
t0 = 1; t1 = 2; e = 1e-4; n = 50;
ts = [t0 t1];

for i = 1:n
    t2 = t1 - f(t1) * (t1 - t0) / (f(t1) - f(t0));
    ts(end+1) = t2;
    fprintf('Iteration %d: t = %.6f, error = %.6f\\n', i, t2, abs(t2 - t1));
    if abs(t2 - t1) < e
        fprintf('Root found at t = %.6f after %d iterations\\n', t2, i);
        break;
    end
    t0 = t1;
    t1 = t2;
end

t = linspace(0, 5, 200);
dist = v0*t - 0.5*d_brake*t.^2;
plot(t, dist, 'b', 'LineWidth', 1.5); hold on;
yline(d_target, 'k--');
plot(ts, v0*ts - 0.5*d_brake*ts.^2, 'ro-', 'MarkerFaceColor', 'r');
xlabel('Time (s)'); ylabel('Distance (m)');
title('Secant Method - Car Distance vs Time');
grid on; hold off;`,
  },
  {
    id: 'water_error_lab',
    filename: 'ErrorAnalysis.m',
    title: 'Absolute, Relative & Percentage Error',
    code: `clear; clc; close all;
reference = 100;
approximation = 95;

Ea = abs(reference - approximation);
Er = Ea / abs(reference);
Ep = Er * 100;

fprintf('Reference Value: %.2f\\n', reference);
fprintf('Approximation: %.2f\\n', approximation);
fprintf('Absolute Error: %.4f\\n', Ea);
fprintf('Relative Error: %.6f\\n', Er);
fprintf('Percentage Error: %.2f%%\\n', Ep);

bar([reference approximation]);
set(gca, 'XTickLabel', {'Target', 'Shot'});
ylabel('Distance (m)');
title('Target vs Shot Distance');
grid on;`,
  },
  {
    id: 'rocket_speed_diff',
    filename: 'RocketSpeed.m',
    title: 'Rocket Speed Differentiation',
    code: `clc; clear; close all;
f = @(t) 5*t.^2;
t = 2.5;
h = 0.5;

fwd = (f(t+h) - f(t)) / h;
bwd = (f(t) - f(t-h)) / h;
cen = (f(t+h) - f(t-h)) / (2*h);
exact = 10*t;

fprintf('Forward Difference = %.4f, Error = %.4f\\n', fwd, abs(fwd-exact));
fprintf('Backward Difference = %.4f, Error = %.4f\\n', bwd, abs(bwd-exact));
fprintf('Central Difference = %.4f, Error = %.4f\\n', cen, abs(cen-exact));
fprintf('Exact Derivative = %.4f\\n', exact);

time = linspace(0, 5, 100);
plot(time, f(time), 'b', 'LineWidth', 1.5); hold on;
plot(t, f(t), 'ro', 'MarkerFaceColor', 'r');
xlabel('Time (s)'); ylabel('Altitude (m)');
title('Rocket Altitude vs Time');
grid on; hold off;`,
  },
];
