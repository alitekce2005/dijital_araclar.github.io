$(document).ready(function () {
            // SAYAÇ 1 FONKSİYONLARI (jQuery ile localStorage desteği)
            let counter = parseInt(localStorage.getItem('counter')) || 0;
            let lastCount = parseInt(localStorage.getItem('lastCount')) || 0;

            function updateDisplay() {
                $('#counterValue').text(counter);
                localStorage.setItem('counter', counter);

                // Sayaç değiştiğinde animasyon efekti
                $('#counterValue').css('transform', 'scale(1.15)');
                setTimeout(function () {
                    $('#counterValue').css('transform', 'scale(1)');
                }, 200);
            }

            function updateLastCount() {
                if (lastCount !== 0) {
                    $('#lastCountValue').text(lastCount);
                    $('#lastCountDisplay').show();
                }
            }

            updateDisplay();
            updateLastCount();

            $('#mainClickBtn').on('click', function () {
                counter++;
                updateDisplay();
            });

            $('#plusBtn').on('click', function () {
                counter++;
                updateDisplay();
            });

            $('#minusBtn').on('click', function () {
                counter--;
                updateDisplay();
            });

            $('#resetBtn').on('click', function () {
                if (counter !== 0) {
                    lastCount = counter;
                    localStorage.setItem('lastCount', lastCount);
                    $('#lastCountValue').text(lastCount);
                    $('#lastCountDisplay').show();
                }
                counter = 0;
                updateDisplay();
            });

            // Menü Toggle
            $('#menuToggle').on('click', function () {
                $(this).toggleClass('active');
                $('#sidebar').toggleClass('active');
                $('#sidebarOverlay').toggleClass('active');
            });

            $('#sidebarOverlay').on('click', function () {
                $('#menuToggle').removeClass('active');
                $('#sidebar').removeClass('active');
                $('#sidebarOverlay').removeClass('active');
            });

            // Sayfa Geçişleri
            $('.menu-item').on('click', function () {
                const targetPage = $(this).data('page');

                $('.menu-item').removeClass('active');
                $(this).addClass('active');

                $('.page').removeClass('active');
                $('#' + targetPage + 'Page').addClass('active');

                $('#menuToggle').removeClass('active');
                $('#sidebar').removeClass('active');
                $('#sidebarOverlay').removeClass('active');
            });

            // HESAP MAKİNESİ
            let calcValue = '0';

            window.appendCalc = function (value) {
                if (calcValue === '0' && value !== '.') {
                    calcValue = value;
                } else {
                    calcValue += value;
                }
                $('#calcDisplay').val(calcValue);
            };

            window.clearCalc = function () {
                calcValue = '0';
                $('#calcDisplay').val(calcValue);
            };

            window.deleteLastCalc = function () {
                calcValue = calcValue.slice(0, -1) || '0';
                $('#calcDisplay').val(calcValue);
            };

            window.calculateResult = function () {
                try {
                    calcValue = eval(calcValue.replace('×', '*')).toString();
                    $('#calcDisplay').val(calcValue);
                } catch (e) {
                    $('#calcDisplay').val('Hata');
                    calcValue = '0';
                }
            };

            // KRONOMETRE
            let stopwatchInterval;
            let stopwatchTime = 0;
            let isRunning = false;
            let laps = [];
            let lapCounter = 1;

            function formatTime(ms) {
                const totalMs = Math.floor(ms);
                const centiseconds = Math.floor((totalMs % 1000) / 10);
                const totalSeconds = Math.floor(totalMs / 1000);
                const hours = Math.floor(totalSeconds / 3600);
                const minutes = Math.floor((totalSeconds % 3600) / 60);
                const seconds = totalSeconds % 60;

                return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
            }

            window.startStopwatch = function () {
                if (!isRunning) {
                    isRunning = true;
                    $('#startBtn').text('Durdur').removeClass('start').addClass('stop');
                    $('#lapBtn').prop('disabled', false);

                    const startTime = Date.now() - stopwatchTime;
                    stopwatchInterval = setInterval(function () {
                        stopwatchTime = Date.now() - startTime;
                        $('#stopwatchDisplay').text(formatTime(stopwatchTime));
                    }, 10);
                } else {
                    isRunning = false;
                    $('#startBtn').text('Başlat').removeClass('stop').addClass('start');
                    clearInterval(stopwatchInterval);
                }
            };

            window.recordLap = function () {
                if (isRunning) {
                    const lapTime = stopwatchTime;
                    laps.push(lapTime);

                    $('#lapsContainer').show();

                    let lapHtml = '<div class="lap-item">';
                    lapHtml += '<span class="lap-number">Tur ' + lapCounter + '</span>';
                    lapHtml += '<span class="lap-time">' + formatTime(lapTime);

                    if (laps.length > 1) {
                        const diff = lapTime - laps[laps.length - 2];
                        lapHtml += '<span class="lap-diff">(+' + formatTime(diff) + ')</span>';
                    }

                    lapHtml += '</span></div>';
                    $('#lapsContainer').prepend(lapHtml);

                    if (laps.length > 1) {
                        $('.lap-item').removeClass('best-lap worst-lap');

                        const sortedLaps = [...laps].sort((a, b) => a - b);
                        const bestLapTime = sortedLaps[0];
                        const worstLapTime = sortedLaps[sortedLaps.length - 1];

                        $('.lap-item').each(function (index) {
                            const lapIndex = laps.length - 1 - index;
                            const lap = laps[lapIndex];
                            if (lap === bestLapTime && bestLapTime !== worstLapTime) {
                                $(this).addClass('best-lap');
                            } else if (lap === worstLapTime && bestLapTime !== worstLapTime) {
                                $(this).addClass('worst-lap');
                            }
                        });
                    }

                    lapCounter++;
                }
            };

            window.resetStopwatch = function () {
                isRunning = false;
                clearInterval(stopwatchInterval);
                stopwatchTime = 0;
                laps = [];
                lapCounter = 1;

                $('#stopwatchDisplay').text('00:00:00.00');
                $('#startBtn').text('Başlat').removeClass('stop').addClass('start');
                $('#lapBtn').prop('disabled', true);
                $('#lapsContainer').html('').hide();
            };

            // BİRİM DEĞİŞTİRİCİ
            let exchangeRates = {};

            // Döviz kurlarını al
            function fetchExchangeRates() {
                $.ajax({
                    url: 'https://api.exchangerate-api.com/v4/latest/USD',
                    method: 'GET',
                    success: function (data) {
                        exchangeRates = data.rates;
                        exchangeRates['USD'] = 1;
                        updateExchangeRateInfo();
                        convertCurrency();
                    },
                    error: function () {
                        $('#exchangeRateInfo').html('Döviz kurları yüklenemedi. Lütfen daha sonra tekrar deneyin.');
                    }
                });
            }

            function updateExchangeRateInfo() {
                const from = $('#currencyFrom').val();
                const to = $('#currencyTo').val();
                if (exchangeRates[from] && exchangeRates[to]) {
                    const rate = (exchangeRates[to] / exchangeRates[from]).toFixed(4);
                    $('#exchangeRateInfo').html(`<strong>1 ${from} = ${rate} ${to}</strong> (Güncel kur)`);
                }
            }

            function convertCurrency() {
                const amount = parseFloat($('#currencyInput').val()) || 0;
                const from = $('#currencyFrom').val();
                const to = $('#currencyTo').val();

                if (exchangeRates[from] && exchangeRates[to]) {
                    const result = (amount * exchangeRates[to] / exchangeRates[from]).toFixed(2);
                    $('#currencyOutput').val(result);
                    updateExchangeRateInfo();
                }
            }

            // Uzunluk dönüşümü
            const lengthRates = {
                m: 1,
                km: 0.001,
                cm: 100,
                mm: 1000,
                mi: 0.000621371,
                yd: 1.09361,
                ft: 3.28084,
                in: 39.3701
            };

            function convertLength() {
                const amount = parseFloat($('#lengthInput').val()) || 0;
                const from = $('#lengthFrom').val();
                const to = $('#lengthTo').val();

                const inMeters = amount / lengthRates[from];
                const result = (inMeters * lengthRates[to]).toFixed(6);
                $('#lengthOutput').val(result);
            }

            // Sıcaklık dönüşümü
            function convertTemperature() {
                const amount = parseFloat($('#tempInput').val()) || 0;
                const from = $('#tempFrom').val();
                const to = $('#tempTo').val();

                let celsius;
                if (from === 'c') celsius = amount;
                else if (from === 'f') celsius = (amount - 32) * 5 / 9;
                else celsius = amount - 273.15;

                let result;
                if (to === 'c') result = celsius;
                else if (to === 'f') result = celsius * 9 / 5 + 32;
                else result = celsius + 273.15;

                $('#tempOutput').val(result.toFixed(2));
            }

            // Ağırlık dönüşümü
            const weightRates = {
                kg: 1,
                g: 1000,
                mg: 1000000,
                lb: 2.20462,
                oz: 35.274,
                t: 0.001
            };

            function convertWeight() {
                const amount = parseFloat($('#weightInput').val()) || 0;
                const from = $('#weightFrom').val();
                const to = $('#weightTo').val();

                const inKg = amount / weightRates[from];
                const result = (inKg * weightRates[to]).toFixed(6);
                $('#weightOutput').val(result);
            }

            // Tab geçişleri
            $('.converter-tab').on('click', function () {
                const type = $(this).data('type');
                $('.converter-tab').removeClass('active');
                $(this).addClass('active');
                $('.converter-content').removeClass('active');
                $('#' + type).addClass('active');
            });

            // Döviz işlemleri
            $('#currencyInput, #currencyFrom, #currencyTo').on('change input', convertCurrency);
            $('#swapCurrency').on('click', function () {
                const fromVal = $('#currencyFrom').val();
                const toVal = $('#currencyTo').val();
                $('#currencyFrom').val(toVal);
                $('#currencyTo').val(fromVal);
                convertCurrency();
            });

            // Uzunluk işlemleri
            $('#lengthInput, #lengthFrom, #lengthTo').on('change input', convertLength);
            $('#swapLength').on('click', function () {
                const fromVal = $('#lengthFrom').val();
                const toVal = $('#lengthTo').val();
                $('#lengthFrom').val(toVal);
                $('#lengthTo').val(fromVal);
                convertLength();
            });

            // Sıcaklık işlemleri
            $('#tempInput, #tempFrom, #tempTo').on('change input', convertTemperature);
            $('#swapTemp').on('click', function () {
                const fromVal = $('#tempFrom').val();
                const toVal = $('#tempTo').val();
                $('#tempFrom').val(toVal);
                $('#tempTo').val(fromVal);
                convertTemperature();
            });

            // Ağırlık işlemleri
            $('#weightInput, #weightFrom, #weightTo').on('change input', convertWeight);
            $('#swapWeight').on('click', function () {
                const fromVal = $('#weightFrom').val();
                const toVal = $('#weightTo').val();
                $('#weightFrom').val(toVal);
                $('#weightTo').val(fromVal);
                convertWeight();
            });

            // Sayfa yüklendiğinde döviz kurlarını al
            fetchExchangeRates();

            // Her 5 dakikada bir kurları güncelle
            setInterval(fetchExchangeRates, 300000);
        });