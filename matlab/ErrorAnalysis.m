clear; clc; close all;
reference = 100;
approximation = 95;

Ea = abs(reference - approximation);
Er = Ea / abs(reference);
Ep = Er * 100;

fprintf('Reference Value: %.2f\n', reference);
fprintf('Approximation: %.2f\n', approximation);
fprintf('Absolute Error: %.4f\n', Ea);
fprintf('Relative Error: %.6f\n', Er);
fprintf('Percentage Error: %.2f%%\n', Ep);

bar([reference approximation]);
set(gca, 'XTickLabel', {'Target', 'Shot'});
ylabel('Distance (m)');
title('Target vs Shot Distance');
grid on;
