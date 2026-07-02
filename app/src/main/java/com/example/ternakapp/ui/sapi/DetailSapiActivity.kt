package com.example.ternakapp.ui.sapi

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.activity.viewModels
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.ternakapp.data.response.LaporanData
import com.example.ternakapp.data.response.PermintaanRequest
import com.example.ternakapp.databinding.ActivityDetailSapiBinding
import com.example.ternakapp.ui.auth.AuthViewModel
import com.example.ternakapp.ui.auth.ViewModelFactory
import com.example.ternakapp.ui.laporan.FormLaporanActivity
import com.example.ternakapp.ui.laporan.LaporanAdapter
import com.example.ternakapp.ui.laporan.LaporanViewModel
import com.example.ternakapp.utils.ResultState
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

class DetailSapiActivity : AppCompatActivity() {

    private lateinit var binding: ActivityDetailSapiBinding
    private val sapiViewModel: SapiViewModel by viewModels {
        ViewModelFactory.getInstance(this)
    }
    private val laporanViewModel: LaporanViewModel by viewModels {
        ViewModelFactory.getInstance(this)
    }
    private val authViewModel: AuthViewModel by viewModels {
        ViewModelFactory.getInstance(this)
    }

    private var currentSapiId: Int = -1
    private var currentPermintaanId: Int = -1
    private var userRole: String = "peternak"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityDetailSapiBinding.inflate(layoutInflater)
        setContentView(binding.root)

        currentSapiId = intent.getIntExtra(EXTRA_SAPI_ID, -1)
        currentPermintaanId = intent.getIntExtra("EXTRA_PERMINTAAN_ID", -1)
        
        if (currentSapiId == -1) {
            Toast.makeText(this, "ID Sapi tidak valid", Toast.LENGTH_SHORT).show()
            finish()
            return
        }

        setupRecyclerView()
        setupAction()
        fetchDetailSapi(currentSapiId)
    }

    override fun onResume() {
        super.onResume()
        lifecycleScope.launch {
            userRole = authViewModel.getRole().first() ?: "peternak"
            if (userRole == "petugas") {
                binding.btnLaporkanBirahiLagi.visibility = View.GONE
                binding.layoutAksiPetugas.visibility = View.VISIBLE
            } else {
                binding.btnLaporkanBirahiLagi.visibility = View.VISIBLE
                binding.layoutAksiPetugas.visibility = View.GONE
            }

            if (currentSapiId != -1) {
                fetchTimelineBySapi(currentSapiId)
            }
        }
    }

    private fun setupRecyclerView() {
        binding.rvTimelineLaporan.layoutManager = LinearLayoutManager(this)
    }

    private fun setupAction() {
        binding.btnBack.setOnClickListener { finish() }

        binding.btnLaporkanBirahiLagi.setOnClickListener {
            val request = PermintaanRequest(currentSapiId, "Kandang 1")
            lifecycleScope.launch {
                laporanViewModel.createPermintaan(request).collect { result ->
                    when (result) {
                        is ResultState.Loading -> binding.btnLaporkanBirahiLagi.isEnabled = false
                        is ResultState.Success -> {
                            binding.btnLaporkanBirahiLagi.isEnabled = true
                            Toast.makeText(this@DetailSapiActivity, "Permintaan IB berhasil diajukan!", Toast.LENGTH_SHORT).show()
                            currentPermintaanId = result.data.data?.idPermintaan ?: -1
                            fetchTimelineBySapi(currentSapiId)
                        }
                        is ResultState.Error -> {
                            binding.btnLaporkanBirahiLagi.isEnabled = true
                            Toast.makeText(this@DetailSapiActivity, "Gagal: ${result.error}", Toast.LENGTH_LONG).show()
                        }
                    }
                }
            }
        }
    }

    private fun setupPetugasButtons(latestLaporan: LaporanData) {
        binding.layoutAksiPetugas.visibility = View.VISIBLE
        binding.btnLaporkanBirahiLagi.visibility = View.GONE

        // If not accepted yet, show the Konfirmasi and Tolak buttons
        if (latestLaporan.petugasId == null) {
            binding.layoutKonfirmasi?.visibility = View.VISIBLE
            binding.btnKonfirmasiTugas.visibility = View.VISIBLE
            binding.layoutSubmitLaporan.visibility = View.GONE

            binding.btnKonfirmasiTugas.setOnClickListener {
                konfirmasiTugas(latestLaporan.idLaporan)
            }
            binding.btnTolakTugas?.setOnClickListener {
                tolakTugas(latestLaporan.idLaporan)
            }
        } else {
            binding.layoutKonfirmasi?.visibility = View.GONE
            binding.btnKonfirmasiTugas.visibility = View.GONE
            binding.layoutSubmitLaporan.visibility = View.VISIBLE

            // Show appropriate button based on state flags
            binding.btnLaporIB.visibility = if (latestLaporan.isIB && latestLaporan.flagMenungguLaporan) View.VISIBLE else View.GONE
            binding.btnLaporBunting.visibility = if (latestLaporan.isKebuntingan && latestLaporan.flagMenungguLaporan) View.VISIBLE else View.GONE
            binding.btnLaporLahirKeguguran.visibility = if ((latestLaporan.isKelahiran || latestLaporan.isKeguguran) && latestLaporan.flagMenungguLaporan) View.VISIBLE else View.GONE

            // Wire up click listeners
            binding.btnLaporIB.setOnClickListener { openForm("IB", latestLaporan.idLaporan) }
            binding.btnLaporBunting.setOnClickListener { openForm("Bunting", latestLaporan.idLaporan) }
            binding.btnLaporLahirKeguguran.setOnClickListener { openForm("LahirKeguguran", latestLaporan.idLaporan) }
        }
    }

    private fun openForm(type: String, laporanId: Int) {
        if (currentPermintaanId == -1) {
            Toast.makeText(this, "Silakan Laporkan Birahi dulu untuk membuat Permintaan", Toast.LENGTH_SHORT).show()
            return
        }
        val intent = Intent(this, FormLaporanActivity::class.java)
        intent.putExtra(FormLaporanActivity.EXTRA_LAPORAN_TYPE, type)
        intent.putExtra(FormLaporanActivity.EXTRA_ID_PERMINTAAN, currentPermintaanId)
        intent.putExtra("EXTRA_LAPORAN_ID", laporanId)
        startActivity(intent)
    }

    private fun konfirmasiTugas(laporanId: Int) {
        lifecycleScope.launch {
            laporanViewModel.konfirmasiTugas(laporanId).collect { result ->
                when (result) {
                    is ResultState.Loading -> binding.btnKonfirmasiTugas.isEnabled = false
                    is ResultState.Success -> {
                        binding.btnKonfirmasiTugas.isEnabled = true
                        Toast.makeText(this@DetailSapiActivity, "Tugas berhasil dikonfirmasi", Toast.LENGTH_SHORT).show()
                        fetchTimelineBySapi(currentSapiId)
                    }
                    is ResultState.Error -> {
                        binding.btnKonfirmasiTugas.isEnabled = true
                        Toast.makeText(this@DetailSapiActivity, "Gagal: ${result.error}", Toast.LENGTH_LONG).show()
                    }
                }
            }
        }
    }

    private fun tolakTugas(laporanId: Int) {
        lifecycleScope.launch {
            laporanViewModel.tolakTugas(laporanId).collect { result ->
                when (result) {
                    is ResultState.Loading -> binding.btnTolakTugas.isEnabled = false
                    is ResultState.Success -> {
                        binding.btnTolakTugas.isEnabled = true
                        Toast.makeText(this@DetailSapiActivity, "Tugas ditolak dan disembunyikan", Toast.LENGTH_SHORT).show()
                        finish()
                    }
                    is ResultState.Error -> {
                        binding.btnTolakTugas.isEnabled = true
                        Toast.makeText(this@DetailSapiActivity, "Gagal: ${result.error}", Toast.LENGTH_LONG).show()
                    }
                }
            }
        }
    }

    private fun fetchDetailSapi(id: Int) {
        lifecycleScope.launch {
            sapiViewModel.getSapiById(id).collect { result ->
                if (result is ResultState.Success) {
                    val sapi = result.data.data
                    if (sapi != null) {
                        binding.tvCattleId.text = "ID-${sapi.sapiId}"
                        binding.tvEarTag.text = sapi.eartag ?: "Belum ada Ear Tag"
                        binding.tvBerat.text = "${sapi.berat ?: 0.0} Kg"
                        binding.tvJenis.text = sapi.jenisKelamin.capitalize()
                    }
                }
            }
        }
    }

    private fun fetchTimelineBySapi(idSapi: Int) {
        lifecycleScope.launch {
            laporanViewModel.getLaporanTimelineBySapi(idSapi).collect { result ->
                if (result is ResultState.Success) {
                    val list = result.data.data
                    if (list.isNotEmpty()) {
                        binding.rvTimelineLaporan.adapter = LaporanAdapter(list)
                        if (userRole == "petugas") {
                            setupPetugasButtons(list.first())
                        }
                        // Update currentPermintaanId so that creating new form works correctly with latest cycle
                        currentPermintaanId = list.first().idPermintaan
                    }
                }
            }
        }
    }

    companion object {
        const val EXTRA_SAPI_ID = "extra_sapi_id"
    }
}
